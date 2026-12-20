// Lernmodell: Kompetenz je Lernfeld und Thema (multivariates Elo) plus Schwierigkeit je Aufgabe.
// Grundlage: Pelánek 2016 (Elo in adaptiven Lernsystemen), Abdi u. a. 2019 (multivariates Elo),
// Pavlik u. a. 2009 (PFA: Antwortqualität aus Korrektheit, Zeit und Selbsteinschätzung).
// Das Wann der Wiederholung bleibt bei FSRS (srs.js); hier geht es um das Was.
//
// Gespeichert in settings.modell (klein, wird mit dem Lernstand synchronisiert):
//   { v: 1, theta: { 'lf2': 1000, 'lf2|Schutzmaßnahmen': 1040 }, n: { 'lf2': 12, ... },
//     selbst: { lf2: 3 }, einstieg: { zeit, fragen } | undefined, teilen: bool }
import { FIELDS } from './data/curriculum.js';
import { istDynamisch } from './dynamisch.js';
import { ablenker } from './varianten.js';

export const START = 1000;
export const ZIEL_P = 0.72; // angestrebte Lösungswahrscheinlichkeit für neue Aufgaben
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
  if (it.niveau >= 1 && it.niveau <= 4) d = 800 + [0, 100, 200, 350][it.niveau - 1] + (it.calc ? 100 : 0);
  return d;
}

// Schwierigkeit: vom Server kalibriert (alle Antworten anonym), sonst geschätzt.
export function schwierigkeit(it) {
  if (Number.isFinite(it.schwierigkeit)) return it.schwierigkeit;
  return startSchwierigkeit(it);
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
  return 25;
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

// Einstufungstest, adaptiv (wie ein computerisierter adaptiver Test): Jedes Lernfeld hat eine
// Unsicherheit (sigma, Start 200, weniger, wenn es schon Antworten gibt). Gefragt wird im Lernfeld
// mit der größten Unsicherheit, und zwar die Aufgabe, die du mit etwa 50 % löst (Schwierigkeit
// nahe an der Schätzung). Jede Antwort verschiebt die Schätzung um K = 0,8 · sigma und senkt sigma.
// Karten mit kurzer Antwort werden dafür zu Auswahlfragen (falsche Antworten aus demselben Thema).
export const EINSTIEG = { min: 12, max: 24, ziel: 125 };

export function startSigma(m, lf) {
  if (m.sigma && Number.isFinite(m.sigma[lf])) return m.sigma[lf];
  const n = (m.n && m.n[lf]) || 0;
  return n >= 20 ? 110 : n >= 8 ? 150 : 200;
}

function testbar(it, items, rnd) {
  if (istDynamisch(it) || it.kontext) return null;
  if (it.type === 'mc') return it;
  if (it.type === 'card' && !it.calc && String(it.a || '').length <= 90) {
    const falsch = ablenker(it, items, 3, rnd);
    if (falsch) return { ...it, type: 'mc', options: [it.a, ...falsch], form: 'auswahl' };
  }
  return null;
}

export function einstiegFrage(items, m, gefragt, rnd = Math.random) {
  const lfs = [...new Set(items.map((it) => it.lf))];
  lfs.sort((a, b) => startSigma(m, b) - startSigma(m, a) || rnd() - 0.5);
  for (const lf of lfs) {
    const theta = m.theta[lf] ?? START;
    const pool = items.filter((it) => it.lf === lf && !gefragt.has(it.id));
    // nahe an der Schätzung zuerst; wenige Kandidaten prüfen, ob sie als Auswahl gehen
    pool.sort((a, b) => Math.abs(schwierigkeit(a) - theta) - Math.abs(schwierigkeit(b) - theta) || rnd() - 0.5);
    const nah = [];
    for (const it of pool) {
      const t = testbar(it, items, rnd);
      if (t) nah.push(t);
      if (nah.length >= 4) break;
    }
    if (nah.length) return nah[Math.floor(rnd() * nah.length)];
  }
  return null;
}

export function einstiegAntwort(m, it, richtig) {
  const out = { ...m, theta: { ...m.theta }, n: { ...m.n }, sigma: { ...(m.sigma || {}) } };
  const sigma = startSigma(m, it.lf);
  const theta = out.theta[it.lf] ?? START;
  const delta = 0.8 * sigma * ((richtig ? 1 : 0) - p(theta, schwierigkeit(it)));
  out.theta[it.lf] = Math.round(theta + delta);
  const tk = themaKey(it);
  out.theta[tk] = Math.round((out.theta[tk] ?? theta) + delta);
  out.sigma[it.lf] = Math.max(60, Math.round(sigma * 0.78));
  out.n[it.lf] = (out.n[it.lf] || 0) + 1;
  return out;
}

// Wie viele Fragen noch, bis alle Lernfelder genau genug sind (geschätzt), und ob Schluss ist.
export function einstiegRest(items, m, gestellt) {
  const lfs = [...new Set(items.map((it) => it.lf))];
  let rest = 0;
  for (const lf of lfs) {
    let s = startSigma(m, lf);
    while (s > EINSTIEG.ziel) (s *= 0.78), rest++;
  }
  rest = Math.min(rest, EINSTIEG.max - gestellt);
  if (gestellt < EINSTIEG.min) rest = Math.max(rest, EINSTIEG.min - gestellt);
  return { rest: Math.max(0, rest), fertig: gestellt >= EINSTIEG.max || (gestellt >= EINSTIEG.min && rest <= 0) };
}

// Bewertung ohne Selbsteinschätzung: aus richtig/falsch (oder Punkten) und der Zeit.
//   urteil: 'richtig' | 'teilweise' | 'falsch'; gewusst: bei Karten das eigene Ja/Nein
export function autoBewertung({ urteil, punkte, sek, ziel }) {
  if (Number.isFinite(punkte)) {
    if (punkte <= 4) return 1;
    if (punkte <= 6) return 2;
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
