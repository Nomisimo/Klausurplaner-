// Lernmodell: Kompetenz je Lernfeld und Thema (multivariates Elo) plus Schwierigkeit je Aufgabe.
// Grundlage: Pelánek 2016 (Elo in adaptiven Lernsystemen), Abdi u. a. 2019 (multivariates Elo),
// Pavlik u. a. 2009 (PFA: Antwortqualität aus Korrektheit, Zeit und Selbsteinschätzung).
// Der Einstufungstest für die Startwerte steht in einstufung.js.
// Das Wann der Wiederholung bleibt bei FSRS (srs.js); hier geht es um das Was.
//
// Gespeichert in settings.modell (klein, wird mit dem Lernstand synchronisiert):
//   { v: 1, theta: { 'lf2': 1000, 'lf2|Schutzmaßnahmen': 1040 }, n: { 'lf2': 12, ... },
//     selbst: { lf2: 3 }, einstieg: { zeit, fragen } | undefined, teilen: bool }
import { FIELDS } from './data/curriculum.js';
import { RICHTIG_AB, TEILWEISE_AB } from './punkte.js';
import { mitStufen, FREI, stufeAus } from './luecken.js';

export const START = 1000;
export const ZIEL_P = 0.8; // angestrebte Lösungswahrscheinlichkeit für neue Aufgaben
const ANTEIL_THEMA = 0.7; // Thema zählt 70 %, Lernfeld 30 % (Q-Matrix)

// Selbsteinschätzung 1..5 → Startkompetenz
export const SELBST = [
  { wert: 1, text: 'Neu für mich', elo: 850 },
  { wert: 2, text: 'Grundlagen', elo: 925 },
  { wert: 3, text: 'Geht so', elo: 1000 },
  { wert: 4, text: 'Sicher', elo: 1100 },
  { wert: 5, text: 'Sehr sicher', elo: 1200 },
];

export const leeresModell = () => ({ v: 1, theta: {}, n: {}, tempo: {} });
export const modellAus = (settings) => {
  const m = (settings && settings.modell) || {};
  return { ...leeresModell(), ...m, theta: { ...(m.theta || {}) }, n: { ...(m.n || {}) }, tempo: { ...(m.tempo || {}) } };
};

export const themaKey = (it) => `${it.lf}|${it.topic}`;

// Erwartete Lösungswahrscheinlichkeit nach Elo.
export const p = (theta, d) => 1 / (1 + 10 ** ((d - theta) / 400));

// Startschwierigkeit einer Aufgabe ohne Antwortdaten (Recherche 3.1):
// 800 + kognitive Stufe (Bloom) + Rechen- und Kontextaufwand.
export function startSchwierigkeit(it) {
  let d = 800;
  if (it.type === 'card') d += 100;
  if (it.type === 'open') d += 200;
  if (it.kontext) d += 150; // Szenario: Analyse, Transfer
  if (it.calc) {
    d += 200;
    const schritte = it.berechnet ? Object.keys(it.berechnet).length : it.formula ? 1 : 2;
    d += schritte >= 3 ? 200 : 100;
  } else if (String(it.a || '').length > 160) d += 100; // lange Antwort: mehr zu wissen
  // Frei antworten ist schwerer als erkennen, auch bei gleichem Niveau
  if (it.niveau >= 1 && it.niveau <= 4) d = 800 + [0, 100, 200, 350][it.niveau - 1] + (it.calc ? 100 : 0) + (it.type === 'open' ? 200 : 0);
  return d;
}

// Schwierigkeit: vom Server kalibriert (alle Antworten anonym), sonst geschätzt.
export function schwierigkeit(it) {
  const start = startSchwierigkeit(it);
  if (!Number.isFinite(it.schwierigkeit)) return start;
  // Frühere Karten sind jetzt offene Fragen: Messwerte von damals machen sie nicht wieder leicht
  return it.type === 'open' ? Math.max(it.schwierigkeit, start - 100) : it.schwierigkeit;
}

// Offene Fragen beginnen als Lückentext und werden erst mit der Zeit frei beantwortet
const FORM_ABZUG = [200, 100, 0];
export const formSchwierigkeit = (it, stufe) => schwierigkeit(it) - FORM_ABZUG[stufe];
// Chance, eine neue Aufgabe in der Form zu lösen, in der sie zuerst kommt
export const pNeu = (m, it) => p(kompetenz(m, it.lf, it.topic), mitStufen(it) ? formSchwierigkeit(it, 0) : schwierigkeit(it));

// Form einer offenen Frage: 0 Lücken mit Auswahl, 1 Lücken ausfüllen, 2 frei.
// Wer das Thema schon gut kann, antwortet gleich frei.
export function formStufe(m, it, st) {
  if (!mitStufen(it)) return FREI;
  return !(st && st.fsrs) && pAufgabe(m, it) >= ZIEL_P ? FREI : stufeAus(st);
}

// Kompetenz für ein Thema: Thema und Lernfeld gemischt; ungesehenes Thema erbt das Lernfeld.
export function kompetenz(m, lf, topic) {
  const tf = m.theta[lf] ?? START;
  const tt = m.theta[`${lf}|${topic}`] ?? tf;
  return ANTEIL_THEMA * tt + (1 - ANTEIL_THEMA) * tf;
}

export const pAufgabe = (m, it) => p(kompetenz(m, it.lf, it.topic), schwierigkeit(it));

// Zielzeit in Sekunden: Median der Server-Daten, sonst eigener Median, sonst grob nach Typ.
export function zielzeit(it, st) {
  if (Number.isFinite(it.zielzeit) && it.zielzeit > 0) return it.zielzeit;
  const z = st && Array.isArray(st.zeiten) ? [...st.zeiten].sort((a, b) => a - b) : [];
  if (z.length >= 3) return z[Math.floor(z.length / 2)];
  if (it.calc) return 90;
  if (it.type === 'open') return 150;
  if (it.type === 'mc') return 20;
  if (it.type === 'luecke') return it.auswahl ? 30 : 45;
  if (it.type === 'beschriften' || it.type === 'verbinden') return 60;
  return 25;
}

// Zeit bis zur nächsten Aufgabe: beantworten, Lösung lesen und ein Anteil für Wiederholungen
export function zeitbedarf(it, st, m) {
  const luecke = m && mitStufen(it) ? formStufe(m, it, st) : FREI;
  return (luecke < FREI ? zielzeit({ type: 'luecke', auswahl: luecke === 0 }) : zielzeit(it, st)) * 1.15 + 10;
}

// Antwortqualität Q (0..1) aus Selbstbewertung/Ergebnis, Teilpunkten und Zeit.
//   rating 1..4 (Nochmal, Schwer, Gut, Leicht), punkte 0..10 (Claude), richtig (Auswahl/Ergebnis)
export function qualitaet({ rating, punkte, richtig, sek, ziel }) {
  let q = [0, 0, 0.6, 0.85, 1][rating] ?? 0.5;
  if (Number.isFinite(punkte)) q = 0.5 * q + 0.5 * (punkte / 10);
  if (richtig === false) q = Math.min(q, 0.15);
  if (richtig === true) q = Math.max(q, 0.6);
  if (q > 0.3 && Number.isFinite(sek) && sek > 0 && ziel) {
    const tf = Math.max(0.5, Math.min(1.2, ziel / sek)); // langsam drückt, schnell hebt etwas
    q = Math.max(0, Math.min(1, q * (0.85 + 0.15 * tf)));
  }
  return q;
}

// Abklingendes K: am Anfang große Schritte, mit mehr Antworten feiner.
const kLerner = (n, start = 150) => 24 + (start - 24) * Math.exp(-n / 6);

// Neues Modell nach einer Antwort. Wiederholungen derselben Aufgabe innerhalb von 12 Stunden
// zählen nicht für die Kompetenz (die Lösung ist noch im Kurzzeitgedächtnis), nur für FSRS.
export function aktualisiere(m, it, q, { kStart, tempo } = {}) {
  const out = { ...m, theta: { ...m.theta }, n: { ...m.n }, tempo: { ...(m.tempo || {}) } };
  const tk = themaKey(it);
  const before = kompetenz(m, it.lf, it.topic);
  const erw = p(before, schwierigkeit(it));
  const nt = out.n[tk] || 0;
  const nf = out.n[it.lf] || 0;
  const tf = out.theta[it.lf] ?? START;
  const tt = out.theta[tk] ?? tf;
  out.theta[tk] = Math.round(tt + kLerner(nt, kStart) * (q - erw));
  out.theta[it.lf] = Math.round(tf + 0.5 * kLerner(nf, kStart) * (q - erw));
  out.n[tk] = nt + 1;
  out.n[it.lf] = nf + 1;
  // Tempo je Thema (gleitend): Antwortzeit / Zielzeit, nur bei richtigen Antworten
  if (Number.isFinite(tempo) && tempo > 0 && q >= 0.6) {
    const alt = out.tempo[tk];
    out.tempo[tk] = Math.round((alt ? 0.7 * alt + 0.3 * tempo : tempo) * 100) / 100;
  }
  return { modell: out, erwartet: erw, vorher: before };
}

export function zaehltFuerKompetenz(st, now = new Date()) {
  return !st || !st.last || now - new Date(st.last) > 12 * 3600000;
}

// Kompetenz als Anteil 0..1 für Balken: Chance auf eine mittlere Prüfungsaufgabe (Schwierigkeit 1100).
export const niveau = (theta) => p(theta, 1100);

export function selbstStart(selbst) {
  const theta = {};
  for (const f of FIELDS) {
    const s = SELBST.find((x) => x.wert === selbst[f.id]);
    if (s) theta[f.id] = s.elo;
  }
  return theta;
}

// Bewertung ohne Selbsteinschätzung: aus richtig/falsch (oder Punkten) und der Zeit.
//   urteil: 'richtig' | 'teilweise' | 'falsch'; gewusst: bei Karten das eigene Ja/Nein
export function autoBewertung({ urteil, punkte, sek, ziel }) {
  if (Number.isFinite(punkte)) {
    if (punkte < TEILWEISE_AB) return 1;
    if (punkte < RICHTIG_AB) return 2;
    return punkte >= 9 && sek && ziel && sek < ziel ? 4 : 3;
  }
  if (urteil === 'falsch') return 1;
  if (urteil === 'teilweise') return 2;
  const tf = sek && ziel ? sek / ziel : 1;
  if (tf < 0.6) return 4;
  if (tf > 1.6) return 2;
  return 3;
}

// Startwerte aus bisherigen Antworten (für alle, die schon vor dem Lernmodell gelernt haben):
// letzte Bewertung jeder Aufgabe, in zeitlicher Reihenfolge, mit kleinen Schritten.
export function ausVerlauf(items, state, m) {
  const seen = new Set();
  const verlauf = [];
  for (const it of items) {
    const sid = it.stateId || it.id;
    const st = state[sid];
    if (seen.has(sid) || !st || !st.lastRating || !st.last) continue;
    seen.add(sid);
    verlauf.push([st.last, it, st.lastRating]);
  }
  verlauf.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  let out = m;
  for (const [, it, r] of verlauf) out = aktualisiere(out, it, qualitaet({ rating: r }), { kStart: 60 }).modell;
  return { modell: out, anzahl: verlauf.length };
}
