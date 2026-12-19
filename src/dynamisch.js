// Dynamische Aufgaben: Werte ändern sich bei jedem Üben.
// Format: docs/AUFGABEN-FORMAT.md, Abschnitt „Dynamische Aufgaben“.
//   variablen: { F: { min, max, schritt } | { werte: [...] }, standard?, runden? }
//   berechnet: { M: { formel: 'F * a', runden: 1 } }   (in dieser Reihenfolge gerechnet)
//   bedingung: 'M <= 2000'
// Platzhalter {{name}} (deutsch formatiert) und {{name:zahl}} (Zahl mit Punkt, für SVG-Attribute).

export const NAME = /^[A-Za-z][A-Za-z0-9_]{0,11}$/;
export const PLATZHALTER = /\{\{\s*([A-Za-z][A-Za-z0-9_]{0,11})(?::(zahl))?\s*\}\}/g;
const MAX_VAR = 6;
const MAX_BER = 8;

export const istDynamisch = (it) => !!(it && it.variablen && Object.keys(it.variablen).length);

// ---------- Formeln: kleiner Parser ohne eval ----------

const FUNK = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
  round: (x, n = 0) => Math.round(x * 10 ** n) / 10 ** n,
  log10: Math.log10,
  sin: (g) => Math.sin((g * Math.PI) / 180),
  cos: (g) => Math.cos((g * Math.PI) / 180),
  tan: (g) => Math.tan((g * Math.PI) / 180),
};

function tokens(text) {
  const out = [];
  const re = /\s*(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(<=|>=|==|!=|&&|\|\||[-+*/^(),<>!]))/y;
  let i = 0;
  const s = String(text);
  while (i < s.length) {
    if (/^\s*$/.test(s.slice(i))) break;
    re.lastIndex = i;
    const m = re.exec(s);
    if (!m) throw new Error(`Formel „${s}“: unerwartetes Zeichen bei „${s.slice(i, i + 8)}“`);
    out.push(m[1] !== undefined ? { t: 'zahl', v: Number(m[1]) } : m[2] !== undefined ? { t: 'name', v: m[2] } : { t: 'op', v: m[3] });
    i = re.lastIndex;
  }
  return out;
}

// Formel → Funktion(env) → Zahl. Wirft bei Syntaxfehlern. namen: Set erlaubter Namen (zur Prüfung)
export function kompiliere(text, namen) {
  if (String(text).length > 300) throw new Error('Formel zu lang (höchstens 300 Zeichen)');
  const tk = tokens(text);
  let p = 0;
  const peek = () => tk[p];
  const ist = (v) => peek() && peek().t === 'op' && peek().v === v;
  const weg = (v) => {
    if (!ist(v)) throw new Error(`Formel „${text}“: „${v}“ erwartet`);
    p++;
  };
  const bin = (next, ops) => () => {
    let l = next();
    while (peek() && peek().t === 'op' && ops[peek().v]) {
      const f = ops[tk[p++].v];
      const a = l;
      const b = next();
      l = (e) => f(a(e), b(e));
    }
    return l;
  };
  const prim = () => {
    const t = tk[p++];
    if (!t) throw new Error(`Formel „${text}“ ist unvollständig`);
    if (t.t === 'zahl') return () => t.v;
    if (t.t === 'op' && t.v === '(') {
      const e = oder();
      weg(')');
      return e;
    }
    if (t.t === 'op' && (t.v === '-' || t.v === '+' || t.v === '!')) {
      const e = pot();
      return t.v === '-' ? (x) => -e(x) : t.v === '!' ? (x) => (e(x) ? 0 : 1) : e;
    }
    if (t.t === 'name') {
      if (ist('(')) {
        const f = FUNK[t.v];
        if (!f) throw new Error(`Formel „${text}“: Funktion „${t.v}“ gibt es nicht`);
        p++;
        const args = [];
        if (!ist(')')) {
          args.push(oder());
          while (ist(',')) {
            p++;
            args.push(oder());
          }
        }
        weg(')');
        return (e) => f(...args.map((a) => a(e)));
      }
      if (t.v === 'pi') return () => Math.PI;
      if (namen && !namen.has(t.v)) throw new Error(`Formel „${text}“: „${t.v}“ ist nicht definiert`);
      return (e) => {
        if (!(t.v in e)) throw new Error(`„${t.v}“ ist nicht definiert`);
        return e[t.v];
      };
    }
    throw new Error(`Formel „${text}“: „${t.v}“ an falscher Stelle`);
  };
  // Potenz rechtsassoziativ
  const pot = () => {
    const b = prim();
    if (ist('^')) {
      p++;
      const x = pot();
      return (e) => b(e) ** x(e);
    }
    return b;
  };
  const mal = bin(pot, { '*': (a, b) => a * b, '/': (a, b) => a / b });
  const plus = bin(mal, { '+': (a, b) => a + b, '-': (a, b) => a - b });
  const vgl = bin(plus, { '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b) });
  const und = bin(vgl, { '&&': (a, b) => +(a && b) });
  const oder = bin(und, { '||': (a, b) => +(a || b) });
  const e = oder();
  if (p < tk.length) throw new Error(`Formel „${text}“: zu viel am Ende („${tk[p].v}“)`);
  return e;
}

// ---------- Werte ----------

function stufen(v) {
  if (Array.isArray(v.werte)) return v.werte.map(Number);
  const out = [];
  for (let x = Number(v.min), i = 0; x <= Number(v.max) + 1e-9 && i <= 200; x += Number(v.schritt), i++) out.push(Math.round(x * 1e9) / 1e9);
  return out;
}

export function standardWerte(it) {
  const env = {};
  for (const [n, v] of Object.entries(it.variablen || {})) env[n] = v.standard !== undefined ? Number(v.standard) : stufen(v)[0];
  return rechne(it, env);
}

function rechne(it, env) {
  for (const [n, b] of Object.entries(it.berechnet || {})) env[n] = kompiliere(b.formel)(env);
  return env;
}

// Neue Werte ziehen. rnd: Zufallsquelle 0..1. Passt die Bedingung 50-mal nicht, bleiben die Standardwerte.
export function ziehe(it, rnd = Math.random) {
  const bed = it.bedingung ? kompiliere(it.bedingung) : null;
  for (let i = 0; i < 50; i++) {
    const env = {};
    for (const [n, v] of Object.entries(it.variablen || {})) {
      const s = stufen(v);
      env[n] = s[Math.floor(rnd() * s.length)];
    }
    rechne(it, env);
    if (Object.values(env).every(Number.isFinite) && (!bed || bed(env))) return env;
  }
  return standardWerte(it);
}

// Anzeige: deutsch, mit Tausenderpunkt ab 10 000, auf „runden“ Stellen (Variablen bis 3, berechnet Standard 2).
export function zahlText(x, runden) {
  if (!Number.isFinite(x)) return '–';
  const r = Math.round(x * 10 ** runden) / 10 ** runden;
  return r.toLocaleString('de-DE', { maximumFractionDigits: runden, useGrouping: Math.abs(r) >= 10000 ? true : false });
}

function stellen(it, name) {
  if (it.variablen && it.variablen[name]) return it.variablen[name].runden ?? 3;
  if (it.berechnet && it.berechnet[name]) return it.berechnet[name].runden ?? 2;
  return 2;
}

export function setzeEin(text, it, env) {
  if (typeof text !== 'string' || !text.includes('{{')) return text;
  return text.replace(PLATZHALTER, (ganz, name, art) => {
    if (!(name in env)) return ganz;
    const st = stellen(it, name);
    if (art === 'zahl') return String(Math.round(env[name] * 10 ** Math.max(st, 3)) / 10 ** Math.max(st, 3));
    return zahlText(env[name], st);
  });
}

// Die Aufgabe mit eingesetzten Werten. env fehlt → neue Werte ziehen.
export function instanz(it, env) {
  if (!istDynamisch(it)) return it;
  const w = env || ziehe(it);
  const s = (x) => setzeEin(x, it, w);
  const out = { ...it, werte: w, q: s(it.q), a: s(it.a), erkl: s(it.erkl), kontext: s(it.kontext), bild: s(it.bild) };
  if (Array.isArray(it.options)) out.options = it.options.map(s);
  if (it.dd) out.dd = Object.fromEntries(Object.entries(it.dd).map(([k, v]) => [k, s(v)]));
  if (it.ergebnis) {
    const roh = String(it.ergebnis.wert).trim();
    const m = /^\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}$/.exec(roh) || /^([A-Za-z][A-Za-z0-9_]*)$/.exec(roh);
    out.ergebnis = { ...it.ergebnis, wert: m && m[1] in w ? w[m[1]] : Number(roh) };
  }
  return out;
}

// ---------- Prüfung beim Import ----------

// Liest variablen/berechnet/bedingung aus einer Import-Aufgabe. Wirft bei Fehlern, warn() für Hinweise.
export function leseDynamik(a, warn) {
  if (a.variablen === undefined && a.berechnet === undefined) return null;
  if (!a.variablen || typeof a.variablen !== 'object' || Array.isArray(a.variablen)) throw new Error('variablen muss ein Objekt sein');
  const variablen = {};
  const namen = new Set();
  const eintraege = Object.entries(a.variablen);
  if (!eintraege.length) throw new Error('variablen ist leer');
  if (eintraege.length > MAX_VAR) throw new Error(`höchstens ${MAX_VAR} variablen`);
  for (const [n, v] of eintraege) {
    if (!NAME.test(n) || n === 'pi' || FUNK[n]) throw new Error(`Variablenname „${n}“ geht nicht (Buchstabe, dann Buchstaben, Ziffern oder _, höchstens 12 Zeichen)`);
    if (!v || typeof v !== 'object') throw new Error(`Variable ${n} muss ein Objekt sein`);
    const out = {};
    if (Array.isArray(v.werte)) {
      const w = v.werte.map(Number);
      if (w.length < 2 || w.length > 20 || !w.every(Number.isFinite)) throw new Error(`Variable ${n}: werte braucht 2 bis 20 Zahlen`);
      out.werte = w;
    } else {
      const [min, max, schritt] = [Number(v.min), Number(v.max), Number(v.schritt)];
      if (![min, max, schritt].every(Number.isFinite) || schritt <= 0 || max <= min) throw new Error(`Variable ${n}: braucht werte oder min < max und schritt > 0`);
      if ((max - min) / schritt > 200) throw new Error(`Variable ${n}: höchstens 200 Stufen`);
      Object.assign(out, { min, max, schritt });
    }
    if (v.standard !== undefined) {
      if (!Number.isFinite(Number(v.standard))) throw new Error(`Variable ${n}: standard muss eine Zahl sein`);
      out.standard = Number(v.standard);
    }
    if (v.runden !== undefined) out.runden = Math.max(0, Math.min(6, Math.round(Number(v.runden)) || 0));
    variablen[n] = out;
    namen.add(n);
  }
  const berechnet = {};
  const bEintraege = Object.entries(a.berechnet || {});
  if (bEintraege.length > MAX_BER) throw new Error(`höchstens ${MAX_BER} berechnete Werte`);
  for (const [n, b] of bEintraege) {
    if (!NAME.test(n) || namen.has(n) || n === 'pi' || FUNK[n]) throw new Error(`berechneter Name „${n}“ geht nicht oder ist doppelt`);
    if (!b || typeof b.formel !== 'string') throw new Error(`berechnet.${n} braucht eine formel`);
    kompiliere(b.formel, namen);
    berechnet[n] = { formel: b.formel.trim() };
    if (b.runden !== undefined) berechnet[n].runden = Math.max(0, Math.min(6, Math.round(Number(b.runden)) || 0));
    namen.add(n);
  }
  const dyn = { variablen, ...(bEintraege.length ? { berechnet } : {}) };
  if (a.bedingung !== undefined) {
    kompiliere(String(a.bedingung), namen);
    dyn.bedingung = String(a.bedingung).trim();
  }
  // Rechnet es mit den Standardwerten und mit ein paar Zufallswerten?
  const env = standardWerte(dyn);
  for (const [n, x] of Object.entries(env)) if (!Number.isFinite(x)) warn(`${n} ist mit den Standardwerten keine Zahl (Division durch 0?)`);
  if (dyn.bedingung) {
    const bed = kompiliere(dyn.bedingung);
    let ok = 0;
    for (let i = 0; i < 40; i++) if (bed(ziehe({ ...dyn, bedingung: undefined }))) ok++;
    if (!ok) throw new Error('bedingung passt zu keiner gezogenen Kombination');
  }
  return dyn;
}

// Platzhalter in einem Text, die es nicht gibt
export function fremdePlatzhalter(text, namen) {
  const out = [];
  for (const m of String(text || '').matchAll(PLATZHALTER)) if (!namen.has(m[1])) out.push(m[1]);
  return out;
}

// Für Listen und Vorschauen: die Aufgabe mit Standardwerten
export const mitStandard = (it) => (istDynamisch(it) ? instanz(it, standardWerte(it)) : it);

// Berechnete Werte zu gegebenen Variablen neu rechnen (z. B. nachdem sich eine Formel geändert hat)
export function rechneNeu(it, env) {
  const nur = {};
  for (const n of Object.keys(it.variablen || {})) nur[n] = env[n];
  return rechne(it, nur);
}
