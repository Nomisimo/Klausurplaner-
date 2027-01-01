// Arbeitsblätter: Auswahl nach Stichwort, Aufbau in Stufen wie in Moodle, Auswertung und Eintragen ins Lernen.
import { ergebnisAus, pruefe, zeigeErgebnis } from './ergebnis.js';
import { review, recall, localDay, Rating } from './srs.js';
import { spielstand, antwort } from './gamification.js';
import { formelEintrag, seiteVonEintrag } from './formelverweis.js';
import { buchstaben, werteAus } from './verbinden.js';

const sid = (it) => it.stateId || it.id;

export const STUFEN = [
  { id: 0, titel: 'Teil A: Grundlagen', text: 'Begriffe und Fakten' },
  { id: 1, titel: 'Teil B: Verstehen', text: 'Zusammenhänge, Zuordnen, Beschriften' },
  { id: 2, titel: 'Teil C: Anwenden', text: 'Rechnen und Bestimmen' },
  { id: 3, titel: 'Teil D: Transfer', text: 'Begründen, Planen, Fälle' },
];

export function stufeVon(it) {
  if (it.type === 'open' || it.kontext) return 3;
  if (it.calc || it.ergebnis || it.variablen || it.formula) return 2;
  if (it.type === 'beschriften' || it.type === 'verbinden' || String(it.a || '').length > 140) return 1;
  return 0;
}

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');

// Text, in dem gesucht wird
const suchtext = (it) => norm([it.q, it.a, it.topic, it.quelle, it.erkl, it.kontext, ...(it.options || [])].join(' '));

// Alle Wörter der Suche müssen vorkommen (auch als Wortteil: „hebel“ findet „Hebelgesetz“)
export function sucheBlatt(items, text) {
  const woerter = norm(text).split(/[\s,;]+/).filter((w) => w.length >= 2);
  if (!woerter.length) return items;
  return items.filter((it) => {
    const t = suchtext(it);
    return woerter.every((w) => t.includes(w));
  });
}

const STOPP = new Set(
  'welche welcher welches wieviel wie viel nenne nennen erklaere erklären beschreibe berechne bestimme gegeben gesucht warum wofuer wofür werden wurde wird einer eines einem einen diese dieser dieses jedes jeder zwischen unterschied beispiel aufgabe frage antwort richtig falsch innerhalb während waehrend bitte sowie wenn dann damit dabei einheit einheiten schritte schritt personen person geraet geraete angabe angaben ergebnis rechnung formel'
    .split(' ')
    .map(norm),
);

// Unterthemen-Vorschläge: häufige Fachwörter (groß geschrieben, ab 5 Buchstaben) in mehreren Aufgaben
export function unterthemen(items, n = 8) {
  if (items.length < 4) return [];
  const zahl = new Map();
  for (const it of items) {
    const gesehen = new Set();
    for (const w of String(it.q + ' ' + (it.a || '')).match(/\b[A-ZÄÖÜ][a-zäöüß]{4,}(?:[a-zäöüß-]*)\b/g) || []) {
      const k = norm(w).replace(/(en|es|e|s|n)$/, '');
      if (k.length < 4 || STOPP.has(norm(w)) || gesehen.has(k)) continue;
      gesehen.add(k);
      const e = zahl.get(k) || { n: 0, wort: w };
      e.n++;
      if (w.length < e.wort.length) e.wort = w;
      zahl.set(k, e);
    }
  }
  return [...zahl.values()]
    .filter((e) => e.n >= 2 && e.n <= items.length * 0.8)
    .sort((a, b) => b.n - a.n || a.wort.localeCompare(b.wort, 'de'))
    .slice(0, n)
    .map((e) => e.wort);
}

// Blatt zusammenstellen: aus jeder Stufe etwas (soweit vorhanden), Schwaches und Neues zuerst gewählt,
// dann aufbauend sortiert: Stufe, innerhalb der Stufe leicht vor schwer.
export function baueBlatt(items, data, n = 12, zufall = Math.random) {
  const now = new Date();
  const wert = (it) => {
    const st = data.state[sid(it)];
    return (st && st.fsrs ? recall(st, now) : 0.5) + zufall() * 0.4;
  };
  const sichtbar = items.filter((it) => !(data.state[sid(it)] || {}).hidden);
  const proStufe = STUFEN.map((s) => sichtbar.filter((it) => stufeVon(it) === s.id).sort((a, b) => wert(a) - wert(b)));
  const gewaehlt = [];
  // reihum aus den Stufen ziehen, damit das Blatt alle Stufen abdeckt
  for (let runde = 0; gewaehlt.length < n && proStufe.some((l) => l.length > runde); runde++) {
    for (const l of proStufe) if (l[runde] && gewaehlt.length < n) gewaehlt.push(l[runde]);
  }
  const schwer = (it) => (it.niveau || 2) + ((data.state[sid(it)] || {}).fsrs ? (data.state[sid(it)].fsrs.difficulty || 5) / 10 : 0.5);
  return gewaehlt.sort((a, b) => stufeVon(a) - stufeVon(b) || schwer(a) - schwer(b));
}

export function nachStufen(liste) {
  return STUFEN.map((s) => ({ ...s, items: liste.filter((it) => stufeVon(it) === s.id) })).filter((s) => s.items.length);
}

// Wörter aus der Musterlösung, die in einer guten Antwort vorkommen sollten (für den Schnell-Abgleich)
export function schluesselwoerter(a, max = 8) {
  const w = String(a || '').match(/[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß-]{4,}/g) || [];
  const out = [];
  // Fachwörter bevorzugen: groß geschrieben, mit Ziffern/Großbuchstaben im Wort oder lang
  const fach = (x) => /^[A-ZÄÖÜ]/.test(x) || /\d|[a-zäöü][A-Z]/.test(x) || x.length >= 10;
  for (const x of [...w.filter(fach), ...w.filter((x) => !fach(x) && x.length >= 8)]) {
    const k = norm(x);
    if (STOPP.has(k) || out.some((o) => norm(o) === k)) continue;
    out.push(x);
    if (out.length >= max) break;
  }
  return out;
}

// Freitext grob gegen die Lösung halten: Anteil gefundener Schlüsselwörter → 0 bis 10
export function schnellAbgleich(antwortText, loesung) {
  const ws = schluesselwoerter(loesung);
  if (!ws.length || !String(antwortText || '').trim()) return null;
  const t = norm(antwortText);
  const treffer = ws.filter((w) => t.includes(norm(w).slice(0, Math.max(4, norm(w).length - 2))));
  return { punkte: Math.round((treffer.length / ws.length) * 10), fehlend: ws.filter((w) => !treffer.includes(w)) };
}

// Eine Antwort auswerten. ergebnis: richtig | teilweise | falsch | leer | selbst (selbst einschätzen)
export function bewerte(it, ant) {
  const leer = ant === undefined || ant === null || (typeof ant === 'string' && !ant.trim()) || (Array.isArray(ant) && !ant.some((x) => String(x || '').trim()));
  if (it.type === 'mc') {
    if (leer) return { ergebnis: 'leer' };
    return { ergebnis: ant === it.a ? 'richtig' : 'falsch', loesung: it.a };
  }
  if (it.type === 'beschriften') {
    if (leer) return { ergebnis: 'leer' };
    const felder = it.felder || [];
    const ok = felder.filter((f, i) => norm(String((ant || [])[i] || '').trim()) === norm(f.a)).length;
    const anteil = felder.length ? ok / felder.length : 0;
    return { ergebnis: anteil === 1 ? 'richtig' : anteil >= 0.5 ? 'teilweise' : 'falsch', hinweis: `${ok} von ${felder.length} richtig`, loesung: felder.map((f, i) => `${i + 1}: ${f.a}`).join(', ') };
  }
  if (it.type === 'verbinden') {
    if (leer) return { ergebnis: 'leer' };
    const { richtig, gesamt } = werteAus(it.paare, ant);
    return { ergebnis: richtig === gesamt ? 'richtig' : richtig / gesamt >= 0.5 ? 'teilweise' : 'falsch', hinweis: `${richtig} von ${gesamt} richtig`, loesung: it.a };
  }
  const erg = ergebnisAus(it);
  if (erg) {
    if (leer) return { ergebnis: 'leer' };
    const r = pruefe(String(ant), erg);
    return { ergebnis: r.ok ? 'richtig' : 'falsch', hinweis: r.hinweis, loesung: zeigeErgebnis(erg) };
  }
  if (leer) return { ergebnis: 'leer' };
  const s = schnellAbgleich(ant, it.a);
  return { ergebnis: 'selbst', vorschlag: s ? (s.punkte >= 7 ? 'richtig' : s.punkte >= 4 ? 'teilweise' : 'falsch') : null, abgleich: s, loesung: it.a };
}

export const RATING = { richtig: Rating.Good, teilweise: Rating.Hard, falsch: Rating.Again }; // leer zählt nicht

// Ergebnisse ins Lernen übernehmen: Lernstand, Tageszähler und XP. liste: [{ it, ergebnis }]
export function eintragen(store, examDay, liste, quelle = 'arbeitsblatt') {
  const data = store.data;
  const k = localDay();
  let d = { ...(data.days[k] || {}) };
  let g = spielstand(data.settings, data.days);
  let n = 0;
  for (const { it, ergebnis } of liste) {
    const r = RATING[ergebnis];
    if (!r) continue;
    const id = sid(it);
    if (it.src === 'gen') continue;
    const st = data.state[id];
    const isNew = !st || !st.fsrs;
    store.put('state', id, review(st, r, examDay, { [quelle]: localDay() }));
    d = { ...d, n: (d.n || 0) + 1, ok: (d.ok || 0) + (r >= Rating.Good ? 1 : 0), fresh: (d.fresh || 0) + (isNew ? 1 : 0) };
    g = antwort(g, { rating: r }).g;
    n++;
  }
  if (n) {
    store.put('days', k, d);
    store.putSettings({ gamification: { ...g, combo: 0 } });
  }
  return n;
}

// Für PDF und Druck: Name der Formel und Seite in der Formelsammlung
function formelAngabe(it, settings) {
  const e = formelEintrag(it);
  return e ? { formel: { name: e.name, seite: seiteVonEintrag(settings, e) } } : {};
}

// Inhalt eines Blatts, der ins PDF kommt, damit es sich später wieder einlesen lässt
export function blattDaten({ titel, liste, optionen = {}, settings }) {
  return {
    format: 'pruefungsplaner-blatt',
    v: 1,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    titel,
    datum: localDay(),
    aufgaben: liste.map((it) => ({
      id: it.id,
      stateId: it.stateId,
      src: it.src,
      type: it.type,
      q: it.q,
      a: it.a,
      ...(it.type === 'mc' ? { options: optionen[it.id] || it.options } : {}),
      ...(it.type === 'beschriften' ? { felder: (it.felder || []).map((f) => ({ a: f.a, x: f.x, y: f.y })), options: it.options } : {}),
      ...(it.type === 'verbinden' ? { paare: it.paare, options: buchstaben(it).map((x) => x.text) } : {}),
      ...(it.ergebnis ? { ergebnis: it.ergebnis } : {}),
      ...(it.calc ? { calc: true } : {}),
      ...(it.kontext ? { kontext: it.kontext } : {}),
      ...formelAngabe(it, settings),
      topic: it.topic,
      lf: it.lf,
    })),
  };
}

export function pruefeBlattDaten(x) {
  if (!x || x.format !== 'pruefungsplaner-blatt' || !Array.isArray(x.aufgaben)) throw new Error('Das ist kein Arbeitsblatt aus dem Prüfungsplaner.');
  return x;
}
