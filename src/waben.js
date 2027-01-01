// Spiel „Wortwabe“: alles ohne Oberfläche. Aus den Buchstaben eines Fachbegriffs möglichst viele Wörter bilden,
// der Buchstabe in der Mitte muss immer vorkommen, jeder darf mehrmals vorkommen.
// Die Waben liegen fertig in data/waben.js (gebaut mit scripts/waben-bauen.mjs).
import { NACHSCHLAGEWERK } from './data/nachschlagewerk.js';
import { WABEN } from './data/waben.js';
import { imLexikon, gemeinsam } from './data/faecher.js';
import { hash } from './spiele.js';

export const MIN_LAENGE = 4;
export const SEK = 180; // gegen Freunde, wie im Planer-Server (src/freunde/regeln.js)
export const BONUS_ALLE = 10; // alle Buchstaben benutzt
export const BONUS_FACH = 5; // anderer Begriff aus dem Lexikon
// Stufen beim Spielen allein, in Anteilen des Ziels
export const STUFEN = [
  { ab: 0, name: 'Aushilfe' },
  { ab: 0.15, name: 'Azubi' },
  { ab: 0.4, name: 'Fachkraft' },
  { ab: 0.7, name: 'Crew Chief' },
  { ab: 1, name: 'Meister' },
];

// Einfache Begriffe aus dem Lexikon: Map WORT → Eintrag
export function begriffe(lexikon) {
  const m = new Map();
  for (const e of lexikon)
    for (const w of [e.titel, ...(e.stichworte || [])]) {
      const wort = w.toUpperCase();
      if (/^[A-ZÄÖÜ][a-zäöü]{3,}$/.test(w) && !m.has(wort)) m.set(wort, e);
    }
  return m;
}

const FACH = begriffe(NACHSCHLAGEWERK);

// Eine Wabe zu einer Zeile aus data/waben.js
const wabeAus = ([wort, mitte, woerter]) => ({ wort, mitte, aussen: [...new Set(wort)].filter((c) => c !== mitte).sort(), woerter: new Set(woerter.split(' ')), fach: FACH, eintrag: FACH.get(wort) });
export const wabeVon = (wort) => {
  const z = WABEN.find(([w]) => w === wort);
  return z && FACH.has(wort) ? wabeAus(z) : null;
};

// Waben, die zum eigenen Beruf passen. gemischt: nur aus Fächern, die alle Berufe lernen
export const passende = (gemischt = false) => WABEN.filter(([w]) => FACH.has(w) && (gemischt ? gemeinsam : imLexikon)({ fach: FACH.get(w).fach }));
// Gleicher Schlüssel (Spiel), gleiche Wabe für alle
export function wabeFuer(schluessel, gemischt = false) {
  const h = (z) => hash(`${schluessel}|${z[0]}`);
  return wabeAus(passende(gemischt).reduce((a, b) => (h(b) > h(a) ? b : a)));
}
// Zum Spielen allein: eine, die noch nicht dran war. Sind alle durch, geht es von vorn los.
export function naechsteWabe(fertig = [], rnd = Math.random) {
  const alle = passende();
  const neu = alle.filter(([w]) => !fertig.includes(w));
  const topf = neu.length ? neu : alle;
  return wabeAus(topf[Math.floor(rnd() * topf.length)]);
}

export const alleBuchstaben = (w, wort) => new Set(wort).size === w.aussen.length + 1;
export function punkteFuer(w, wort) {
  const n = [...wort].length;
  return (n === MIN_LAENGE ? 1 : n) + (alleBuchstaben(w, wort) ? BONUS_ALLE : w.fach.has(wort) ? BONUS_FACH : 0);
}
export const summe = (w, gefunden) => gefunden.reduce((s, x) => s + punkteFuer(w, x), 0);

// Was ist mit dieser Eingabe? { ok, punkte, fach, alle } oder { ok: false, text }
export function pruefeWort(w, wort, gefunden) {
  if ([...wort].length < MIN_LAENGE) return { ok: false, text: `Mindestens ${MIN_LAENGE} Buchstaben` };
  if (!wort.includes(w.mitte)) return { ok: false, text: `Ohne ${w.mitte} gilt es nicht` };
  if (gefunden.includes(wort)) return { ok: false, text: 'Hast du schon' };
  if (!w.woerter.has(wort)) return { ok: false, text: 'Nicht in der Wortliste' };
  return { ok: true, punkte: punkteFuer(w, wort), fach: w.fach.has(wort), alle: alleBuchstaben(w, wort) };
}

// Ziel für die höchste Stufe: etwa ein Viertel aller Punkte. In der Liste stehen auch seltene Wörter.
export const zielFuer = (w) => Math.max(30, Math.min(120, Math.round(summe(w, [...w.woerter]) / 4)));
export function stufeBei(punkte, ziel) {
  const i = STUFEN.filter((s) => punkte >= Math.ceil(s.ab * ziel)).length - 1;
  return { nr: i, name: STUFEN[i].name, naechste: STUFEN[i + 1] ? Math.ceil(STUFEN[i + 1].ab * ziel) : null };
}

// Plätze der Felder um die Mitte, in Feldbreiten (x) und Feldhöhen (y). Ein achtes Feld schmiegt sich unten rechts an.
const RING = { ol: [-0.75, -0.5], or: [0.75, -0.5], ul: [-0.75, 0.5], ur: [0.75, 0.5], o: [0, -1], u: [0, 1], ru: [0.75, 1.5] };
const PLAETZE = { 4: ['ol', 'or', 'ul', 'ur'], 5: ['o', 'ol', 'or', 'ul', 'ur'], 6: ['o', 'ol', 'or', 'ul', 'ur', 'u'], 7: ['o', 'ol', 'or', 'ul', 'ur', 'u', 'ru'] };
export const plaetze = (n) => PLAETZE[n].map((k) => RING[k]);
