// Standard-Format für Aufgaben-Dateien (Beschreibung: docs/AUFGABEN-FORMAT.md).
// Wandelt eine Datei in Aufgaben der App um und meldet, was nicht passt.
import { ALLE_FIELDS, fieldById } from './data/curriculum.js';
import { FORMULAS } from './data/formulas.js';
import { rechenwegByKey } from './data/rechenwege.js';
import { istZeichen } from './zeichenbild.js';
import { alsText, lesePaare, rechtsAus } from './verbinden.js';
import { leseDynamik, fremdePlatzhalter, instanz, standardWerte, PLATZHALTER } from './dynamisch.js';

export const FORMAT = 'pruefungsplaner-aufgaben';
export const FORMAT_VERSION = 1;
// Mehrere Quellen mit langen Links (Moodle) brauchen Platz. Bis 0.8.7 waren es 300 Zeichen, das hat Links abgeschnitten.
const MAX_QUELLE = 2000;
export const TYPEN = ['auswahl', 'karte', 'offen', 'rechnung', 'beschriften', 'verbinden', 'szenario'];
export const DIAGRAMME = {
  kreis: ['U', 'I', 'P', 'R'],
  reihe: ['R1', 'R2'],
  parallel: ['R1', 'R2'],
  leitung: ['l', 'A', 'I'],
  drehstrom: ['I'],
  schleife: ['I'],
  licht: ['I', 'r'],
  dmx: ['s', 'ch'],
  projektion: ['w', 't'],
  traverse: ['F', 'a', 'l'],
  anschlag: ['G', 'b'],
  flaschenzug: ['G', 'n'],
  delay: ['s'],
  pegel: ['L1', 'r2'],
  zeichen: ['id'],
};

const fieldIds = new Set(ALLE_FIELDS.map((f) => f.id));
const formulaKeys = new Set(FORMULAS.map((f) => f.key));
const str = (x, max = 4000) => (x === undefined || x === null ? '' : String(x).trim().slice(0, max));

// "LF 8", "lf8", 8, "WiSo" → "lf8" / "wiso", für Mediengestalter/in Bild und Ton "but3", "BuT LF 3", "BuT WiSo" → "but3" / "butwiso"
export function normLf(x) {
  const s = str(x).toLowerCase().replace(/[\s_-]/g, '');
  if (s === 'wiso' || s === 'wirtschaftundsozialkunde') return 'wiso';
  const bt = s.match(/^but(?:lf|lernfeld)?(wiso|\d{1,2})$/);
  if (bt) return [`but${bt[1] === 'wiso' ? bt[1] : Number(bt[1])}`].find((id) => fieldIds.has(id)) || '';
  const m = s.match(/^(?:lf|lernfeld)?(\d{1,2})$/);
  return m && fieldIds.has('lf' + Number(m[1])) ? 'lf' + Number(m[1]) : '';
}

export function slug(s) {
  return (
    str(s, 80)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'x'
  );
}

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

// Nur SVG ohne Skripte, Ereignisse und externe Verweise.
export function safeSvg(svg) {
  const s = str(svg, 100000);
  if (!/^<svg[\s>]/i.test(s) || !/<\/svg>\s*$/i.test(s)) return '';
  if (/<script|<foreignObject|<image|<iframe|@import|url\(\s*["']?(?!#)|\son\w+\s*=|javascript:|(?:xlink:)?href\s*=\s*(?!["']?#)/i.test(s)) return '';
  return s;
}

function grafik(g, warn) {
  if (!g) return {};
  if (typeof g !== 'object') return warn('grafik muss ein Objekt sein'), {};
  if (g.svg) {
    const svg = safeSvg(g.svg);
    if (!svg) return warn('grafik.svg ist kein sauberes SVG (keine Skripte, Links oder Ereignisse erlaubt)'), {};
    const out = { bild: svg };
    // Lösungsfassung: erscheint nach dem Aufdecken statt der Fragefassung
    if (g.loesung) {
      const l = safeSvg(g.loesung);
      if (l) out.bildLoesung = l;
      else warn('grafik.loesung ist kein sauberes SVG, ohne Lösungsgrafik übernommen');
    }
    return out;
  }
  if (g.loesung) warn('grafik.loesung geht nur zusammen mit grafik.svg');
  const typ = str(g.typ).toLowerCase();
  if (!DIAGRAMME[typ]) return warn(`unbekannter Grafik-Typ "${typ}"`), {};
  const werte = {};
  for (const [k, v] of Object.entries(g.werte || {})) {
    if (DIAGRAMME[typ].includes(k)) werte[k] = str(v, 40);
    else warn(`Grafik ${typ} kennt den Wert "${k}" nicht`);
  }
  if (typ === 'zeichen' && !istZeichen(werte.id)) throw new Error(`Zeichen "${werte.id || ''}" gibt es nicht`);
  return { diagram: typ, dd: werte };
}

// Bilder als Antworten: { Antworttext: id eines Zeichens oder SVG }, für jede Antwort eins
function antwortBilder(bilder, options, warn) {
  if (bilder === undefined) return null;
  const out = {};
  for (const o of options) {
    const ref = str((bilder || {})[o], 100000);
    if (!istZeichen(ref) && !safeSvg(ref)) return warn(`bilder: zu „${o.slice(0, 40)}“ fehlt ein Zeichen oder SVG, Antworten bleiben Text`), null;
    out[o] = ref;
  }
  return out;
}

// Verweise auf Lexikon-Einträge: ["ohmsches-gesetz", "leistung"]
function lexikonIds(x, warn) {
  if (x === undefined || x === null) return [];
  const l = Array.isArray(x) ? x : [x];
  const ids = l.map((v) => str(v, 60)).filter((v) => /^[a-z0-9][a-z0-9-]*$/.test(v));
  if (ids.length < l.length) warn('lexikon: nur ids aus Kleinbuchstaben, Ziffern und Bindestrich');
  return [...new Set(ids)].slice(0, 6);
}

// Eine einzelne Aufgabe (auch Teilaufgabe eines Szenarios) umwandeln.
function einzeln(a, base, warn) {
  const typ = str(a.typ).toLowerCase();
  const frage = str(a.frage);
  const antwort = str(a.antwort);
  if (!['auswahl', 'karte', 'offen', 'rechnung', 'beschriften', 'verbinden'].includes(typ)) throw new Error(`typ "${typ || '(leer)'}" gibt es nicht`);
  if (!frage) throw new Error('frage fehlt');
  if (typ === 'beschriften') return beschriften(a, base, frage, warn);
  if (typ === 'verbinden') return verbinden(a, base, frage, warn);
  if (!antwort) throw new Error('antwort fehlt');
  const it = {
    ...base,
    type: typ === 'auswahl' ? 'mc' : typ === 'offen' ? 'open' : 'card',
    q: frage,
    a: antwort,
    erkl: str(a.erklaerung),
    calc: typ === 'rechnung' || !!a.rechnen,
  };
  if (a.quelle) it.quelle = str(a.quelle, MAX_QUELLE);
  const lex = lexikonIds(a.lexikon, warn);
  if (lex.length) it.lexikon = lex;
  if (typ === 'auswahl') {
    const falsch = (Array.isArray(a.falsch) ? a.falsch : []).map((x) => str(x, 500)).filter((x) => x && x !== antwort);
    if (falsch.length < 2) throw new Error('auswahl braucht mindestens 2 falsche Antworten in "falsch"');
    it.options = [antwort, ...falsch.slice(0, 5)];
    const bilder = antwortBilder(a.bilder, it.options, warn);
    if (bilder) it.optionBilder = bilder;
  }
  const dyn = leseDynamik(a.variablen !== undefined || a.berechnet !== undefined ? a : base._dyn || {}, warn);
  delete it._dyn;
  if (dyn) Object.assign(it, dyn);
  if (a.ergebnis !== undefined) {
    const e = a.ergebnis;
    const roh = e && typeof e === 'object' ? String(e.wert).trim() : '';
    const platz = dyn && /^(\{\{\s*[A-Za-z][A-Za-z0-9_]*\s*\}\}|[A-Za-z][A-Za-z0-9_]*)$/.test(roh);
    const wert = platz ? roh : Number(roh.replace(',', '.'));
    if (!platz && !Number.isFinite(wert)) warn('ergebnis.wert muss eine Zahl sein (bei dynamischen Aufgaben auch "{{name}}"), ohne ergebnis übernommen');
    else {
      it.ergebnis = { wert, einheit: str(e.einheit, 20) };
      const tol = Number(e.toleranz);
      if (e.toleranz !== undefined && Number.isFinite(tol) && tol >= 0 && tol <= 0.5) it.ergebnis.toleranz = tol;
      else if (e.toleranz !== undefined) warn('ergebnis.toleranz muss zwischen 0 und 0.5 liegen (0.02 = 2 %)');
      if (e.groesse) it.ergebnis.groesse = str(e.groesse, 12);
      if (!it.calc) warn('ergebnis passt nur zu typ rechnung');
    }
  }
  if (a.formel) {
    if (formulaKeys.has(a.formel)) it.formula = a.formel;
    else warn(`Formel "${a.formel}" gibt es nicht, ohne Formel übernommen`);
  }
  if (a.rechenweg) {
    if (rechenwegByKey[a.rechenweg]) it.rechenweg = a.rechenweg;
    else warn(`Rechenweg "${a.rechenweg}" gibt es nicht, ohne Rechenweg übernommen`);
  }
  Object.assign(it, grafik(a.grafik, warn));
  Object.assign(it, varianten(a, it, typ, warn));
  if (a.zusatz === true) it.zusatz = true;
  if (a.niveau !== undefined) {
    const n = Number(a.niveau);
    if ([1, 2, 3, 4].includes(n)) it.niveau = n;
    else warn('niveau muss 1, 2, 3 oder 4 sein');
  }
  pruefePlatzhalter(it, dyn);
  if (!it.erkl) warn('erklaerung fehlt');
  if (!it.quelle) warn('quelle fehlt');
  return it;
}

// Beschriften: Begriffe per Drag & Drop (oder Antippen) an Stellen der Grafik ziehen.
// felder: [{ x, y, antwort }] mit x/y in Prozent der Grafikbreite und -höhe; falsch: Ablenker.
function beschriften(a, base, frage, warn) {
  const g = a.grafik ? grafik(a.grafik, warn) : { bild: base.bild, ...(base.bildLoesung ? { bildLoesung: base.bildLoesung } : {}) };
  if (!g.bild) throw new Error('beschriften braucht grafik.svg');
  const roh = Array.isArray(a.felder) ? a.felder : [];
  if (roh.length < 2 || roh.length > 12) throw new Error('beschriften braucht 2 bis 12 "felder"');
  const felder = roh.map((f, i) => {
    const x = Number(f && f.x);
    const y = Number(f && f.y);
    const w = str(f && f.antwort, 60);
    if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) throw new Error(`felder[${i}]: x und y müssen zwischen 0 und 100 liegen (Prozent)`);
    if (!w) throw new Error(`felder[${i}]: antwort fehlt`);
    return { x, y, a: w };
  });
  const begriffe = [...new Set(felder.map((f) => f.a))];
  const falsch = (Array.isArray(a.falsch) ? a.falsch : []).map((x) => str(x, 60)).filter((x) => x && !begriffe.includes(x));
  const it = {
    ...base,
    ...g,
    type: 'beschriften',
    q: frage,
    a: felder.map((f, i) => `${i + 1}: ${f.a}`).join(' · '),
    erkl: str(a.erklaerung),
    felder,
    options: [...begriffe, ...falsch.slice(0, 6)],
  };
  if (a.quelle) it.quelle = str(a.quelle, MAX_QUELLE);
  const lex = lexikonIds(a.lexikon, warn);
  if (lex.length) it.lexikon = lex;
  if (a.zusatz === true) it.zusatz = true;
  if (a.variablen) warn('beschriften kann keine variablen, ohne übernommen');
  delete it._dyn;
  if (!it.erkl) warn('erklaerung fehlt');
  if (!it.quelle) warn('quelle fehlt');
  return it;
}

// Verbinden: Seite A mit Seite B. paare: [{ links, rechts }]; falsch: Ablenker für die rechte Seite.
function verbinden(a, base, frage, warn) {
  const paare = lesePaare(a.paare);
  const falsch = (Array.isArray(a.falsch) ? a.falsch : []).map((x) => str(x, 120)).filter(Boolean);
  const it = { ...base, ...grafik(a.grafik, warn), type: 'verbinden', q: frage, a: alsText(paare), erkl: str(a.erklaerung), paare, options: rechtsAus(paare, falsch) };
  if (a.quelle) it.quelle = str(a.quelle, MAX_QUELLE);
  const lex = lexikonIds(a.lexikon, warn);
  if (lex.length) it.lexikon = lex;
  if (a.zusatz === true) it.zusatz = true;
  if (a.variablen) warn('verbinden kann keine variablen, ohne übernommen');
  delete it._dyn;
  if (!it.erkl) warn('erklaerung fehlt');
  if (!it.quelle) warn('quelle fehlt');
  return it;
}

// Andere Formulierungen derselben Frage (gleicher Lernstand). Höchstens 6.
function varianten(a, it, typ, warn) {
  if (a.varianten === undefined) return {};
  if (!Array.isArray(a.varianten)) return warn('varianten muss eine Liste sein'), {};
  const out = [];
  a.varianten.slice(0, 6).forEach((v, i) => {
    const q = str(v && v.frage);
    if (!q) return warn(`Variante ${i + 1}: frage fehlt`);
    const x = { q };
    const ant = str(v.antwort);
    if (ant) x.a = ant;
    const erkl = str(v.erklaerung);
    if (erkl) x.erkl = erkl;
    if (typ === 'auswahl' && Array.isArray(v.falsch)) {
      const falsch = v.falsch.map((f) => str(f, 500)).filter((f) => f && f !== (ant || it.a));
      if (falsch.length >= 2) x.options = [ant || it.a, ...falsch.slice(0, 5)];
      else warn(`Variante ${i + 1}: falsch braucht mindestens 2 Antworten, sonst gelten die der Aufgabe`);
    }
    if (typ === 'auswahl' && v.bilder !== undefined) {
      const bilder = antwortBilder(v.bilder, x.options || it.options, (t) => warn(`Variante ${i + 1}: ${t}`));
      if (bilder) x.optionBilder = bilder;
    }
    out.push(x);
  });
  if (a.varianten.length > 6) warn('höchstens 6 varianten, der Rest fehlt');
  return out.length ? { varianten: out } : {};
}

// Platzhalter {{name}} müssen zu variablen/berechnet passen; ohne variablen gibt es keine.
function pruefePlatzhalter(it, dyn) {
  const texte = [it.q, it.a, it.erkl, it.kontext, it.bild, ...(it.options || []), ...Object.values(it.dd || {}), it.ergebnis && String(it.ergebnis.wert)];
  if (!dyn) {
    if (texte.some((t) => typeof t === 'string' && new RegExp(PLATZHALTER.source).test(t))) throw new Error('Platzhalter {{…}} gehen nur mit "variablen"');
    return;
  }
  const namen = new Set([...Object.keys(dyn.variablen), ...Object.keys(dyn.berechnet || {})]);
  const fremd = [...new Set(texte.flatMap((t) => fremdePlatzhalter(t, namen)))];
  if (fremd.length) throw new Error(`Platzhalter ohne Wert: ${fremd.map((n) => '{{' + n + '}}').join(', ')}`);
  if (it.ergebnis && !Number.isFinite(instanz(it, standardWerte(it)).ergebnis.wert)) throw new Error('ergebnis.wert ergibt mit den Standardwerten keine Zahl');
}

// Datei (Text oder Objekt) → { autor, agent, titel, items, fehler, hinweise, verbergen?, zeigen? }
// verbergen und zeigen: ids, wie sie in der App stehen (z. B. x.lea.rig-001)
export function parseImport(input) {
  const fehler = [];
  const hinweise = [];
  let d = input;
  if (typeof input === 'string') {
    try {
      d = JSON.parse(input.replace(/^\uFEFF/, '').trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
    } catch (e) {
      return { items: [], fehler: ['Die Datei ist kein gültiges JSON: ' + e.message], hinweise };
    }
  }
  const schalter = {};
  for (const art of ['verbergen', 'zeigen']) {
    if (!d || d[art] === undefined) continue;
    if (!Array.isArray(d[art])) return { items: [], fehler: [`"${art}" muss eine Liste von ids sein.`], hinweise };
    const ids = [...new Set(d[art].map((x) => str(x, 80)).filter(Boolean))];
    if (ids.length) schalter[art] = ids;
  }
  if (d && typeof d === 'object' && d.aufgaben === undefined && Object.keys(schalter).length) d = { ...d, aufgaben: [] };
  if (!d || typeof d !== 'object' || !Array.isArray(d.aufgaben)) return { items: [], fehler: ['Es fehlt die Liste "aufgaben".'], hinweise };
  if (d.format && d.format !== FORMAT) hinweise.push(`format sollte "${FORMAT}" sein`);
  if (d.version && Number(d.version) > FORMAT_VERSION) hinweise.push(`Die Datei hat Format-Version ${d.version}, die App kennt ${FORMAT_VERSION}`);
  const autor = str(d.autor, 60);
  const agent = str(d.agent, 40);
  if (!autor) fehler.push('"autor" fehlt (Name der Person, die die Aufgaben erstellt hat)');
  if (!agent) fehler.push('"agent" fehlt (z. B. Claude, ChatGPT, Gemini oder Mensch)');
  if (fehler.length) return { items: [], fehler, hinweise };

  const items = [];
  const ids = new Set();
  d.aufgaben.forEach((a, i) => {
    const wo = `Aufgabe ${i + 1}${a && a.id ? ' (' + a.id + ')' : ''}`;
    try {
      if (!a || typeof a !== 'object') throw new Error('ist kein Objekt');
      const lf = normLf(a.lf);
      if (!lf) throw new Error(`lf "${str(a.lf)}" gibt es nicht (lf1 bis lf11 oder wiso, für Bild und Ton but1 bis but11 oder butwiso)`);
      const field = fieldById[lf];
      const thema = str(a.thema, 120);
      if (!thema) throw new Error('thema fehlt');
      if (!field.topics.includes(thema)) hinweise.push(`${wo}: Thema "${thema}" ist kein Standardthema von ${lf}`);
      const aAutor = str(a.autor, 60) || autor;
      const aAgent = str(a.agent, 40) || agent;
      const eigeneId = str(a.id, 60) || hash(str(a.frage || a.ausgangslage));
      const id = `x.${slug(aAutor)}.${slug(eigeneId)}`.slice(0, 80);
      if (ids.has(id)) throw new Error('id kommt doppelt vor');
      ids.add(id);
      const base = { lf, topic: thema, src: 'import', autor: aAutor, agent: aAgent, quelle: str(a.quelle, MAX_QUELLE) };
      const warn = (t) => hinweise.push(`${wo}: ${t}`);
      if (str(a.typ).toLowerCase() === 'szenario') {
        const lage = str(a.ausgangslage, 8000);
        if (!lage) throw new Error('szenario braucht eine "ausgangslage"');
        const teile = Array.isArray(a.teilaufgaben) ? a.teilaufgaben : [];
        if (!teile.length) throw new Error('szenario braucht "teilaufgaben"');
        const g = grafik(a.grafik, warn);
        const _dyn = a.variablen !== undefined ? { variablen: a.variablen, berechnet: a.berechnet, bedingung: a.bedingung } : undefined;
        teile.forEach((t, n) => {
          const it = einzeln(t || {}, { ...base, ...g, kontext: lage, _dyn }, (x) => warn(`Teil ${n + 1}: ${x}`));
          if (!it.lexikon && a.lexikon) {
            const lex = lexikonIds(a.lexikon, warn);
            if (lex.length) it.lexikon = lex;
          }
          items.push({ ...it, id: `${id}-${n + 1}`.slice(0, 80) });
        });
      } else {
        items.push({ ...einzeln(a, base, warn), id });
      }
    } catch (e) {
      fehler.push(`${wo}: ${e.message}`);
    }
  });
  return { autor, agent, titel: str(d.titel, 120), items, fehler, hinweise, ...schalter };
}

// Zeile unter der Lösung: woher die Aufgabe kommt.
export function herkunft(it) {
  const wer = it.autor ? `Autor: ${it.autor}${it.agent ? ' (' + it.agent + ')' : ''}` : '';
  return [it.quelle ? 'Quelle: ' + it.quelle : '', wer].filter(Boolean).join(' · ');
}

// Gruppen für die Auswahl „Welche Aufgaben nutzen?“
// Eigene Karten aus Material und Claude-Seite haben keinen Autor und bleiben immer drin.
export const autorKey = (it) => (it.autor ? 'autor:' + it.autor : it.src === 'basis' ? 'autor:Grundbestand' : null);
export const agentKey = (it) => (it.agent ? 'agent:' + it.agent : it.src === 'basis' ? 'agent:Claude' : null);
// Quellen einer Aufgabe, vereinfacht zum Filtern: „DIN VDE 0100-520 (Spannungsfall); ArbSchG §§ 4, 5“
// → ['DIN VDE 0100-520', 'ArbSchG']. Links zählen mit ihrer Domain.
export function quellenVon(it) {
  const q = it.quelle || (it.src === 'basis' ? 'Grundbestand' : '');
  if (!q) return [];
  const teile = [];
  // Alles aus Moodle ist eine Quelle: Ein Abschnitt (bis zum „;“), der Moodle nennt, zählt nur als „Moodle“,
  // egal welcher Kurs, welches Lernfeld oder welches Arbeitsblatt dahinter steht.
  for (const abschnitt of String(q).split(';')) {
    if (/moodle|lms\.lernen\.hamburg/i.test(abschnitt)) {
      teile.push('Moodle');
      continue;
    }
    abschnitt
      .replace(/https?:\/\/[^\s;,)]+/g, (u) => {
        try {
          return new URL(u).hostname.replace(/^www\./, '');
        } catch (e) {
          return u;
        }
      })
      .replace(/\([^)]*\)/g, ' ')
      .split(',')
      .map((t) =>
        t
          .split(/§|\bKap\.|\bS\.\s*\d|\bAbs\./)[0]
          .replace(/\s+/g, ' ')
          .trim()
          .replace(/[\s:–-]+$/, '')
          .slice(0, 80),
      )
      .filter((t) => /^\p{L}/u.test(t) && t.length > 1)
      .forEach((t) => teile.push(t));
  }
  return [...new Set(teile)];
}
export const quelleKey = (name) => 'quelle:' + name;

// Abgewählt ist eine Aufgabe, wenn ihr Autor oder Agent abgewählt ist oder alle ihre Quellen.
export function filterItems(items, aus = []) {
  if (!aus.length) return items;
  const s = new Set(aus);
  return items.filter((it) => {
    if (s.has(autorKey(it)) || s.has(agentKey(it))) return false;
    const q = quellenVon(it);
    return !q.length || q.some((n) => !s.has(quelleKey(n)));
  });
}

// Anzahl Aufgaben je Autor und je Agent, für die Auswahl.
export function gruppen(items) {
  const autoren = new Map();
  const agenten = new Map();
  const quellen = new Map();
  for (const it of items) {
    const a = autorKey(it);
    const g = agentKey(it);
    if (a) autoren.set(a, (autoren.get(a) || 0) + 1);
    if (g) agenten.set(g, (agenten.get(g) || 0) + 1);
    for (const n of quellenVon(it)) quellen.set(quelleKey(n), (quellen.get(quelleKey(n)) || 0) + 1);
  }
  const liste = (m) => [...m].map(([key, n]) => ({ key, name: key.split(':').slice(1).join(':'), n })).sort((x, y) => y.n - x.n || x.name.localeCompare(y.name, 'de'));
  return { autoren: liste(autoren), agenten: liste(agenten), quellen: liste(quellen) };
}
