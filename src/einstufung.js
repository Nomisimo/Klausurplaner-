// Einstufungstest: adaptiv, mit Bayes-Schätzung (ähnlich dem 3PL-Modell computerisierter Tests).
//
// Annahme: Kompetenz im Lernfeld = Vorwissen im Lernfeld + allgemeines Niveau g + Abweichung u.
// g gilt für alle Lernfelder gemeinsam. Deshalb sagt jede Antwort auch etwas über die anderen
// Lernfelder aus, und wenige Fragen reichen für ein brauchbares Bild.
// Eine richtige Antwort kann geraten sein (RATEN), eine falsche ein Flüchtigkeitsfehler (PATZER).
//
// Ein Test ist { vorher: { lf: { mu, u } }, antworten: [{ id, lf, topic, d, richtig }] }.
import { FIELDS } from './data/curriculum.js';
import { EINSTUFUNG } from './data/einstufung.js';
import { istDynamisch } from './dynamisch.js';
import { START, p, schwierigkeit, themaKey, niveau } from './lernmodell.js';

// ziel: so genau soll jedes Lernfeld sein (Standardabweichung in Elo-Punkten)
export const EINSTIEG = { min: 24, max: 30, ziel: 125, mehr: 12 };

const RATEN = 0.2; // etwas unter 1/4, weil es „Weiß ich nicht“ gibt
const PATZER = 0.05;
const SIGMA_G = 170;
const SIGMA_U = 160;
// Schwierigkeit je Stufe: Stufe 3 ist die mittelschwere Prüfungsaufgabe aus niveau().
const STUFE = [0, 800, 950, 1100, 1250];

const GITTER = Array.from({ length: 51 }, (_, i) => 400 + i * 24); // 400 bis 1600
const ABW = Array.from({ length: 41 }, (_, i) => -600 + i * 30); // g und u
const glocke = (x, s) => Math.exp(-0.5 * (x / s) ** 2);

const kurzId = (id) => String(id).split('.').pop();
const stufe = (it) => (EINSTUFUNG[it.lf] || {})[kurzId(it.id)];

// Nicht ausgewählte Aufgaben: Die Startschwierigkeit im Lernmodell enthält den Ratebonus schon,
// hier wird Raten getrennt gerechnet, deshalb etwas höher.
export const testSchwierigkeit = (it) => STUFE[stufe(it)] ?? schwierigkeit(it) + 150;

export const pRichtig = (theta, d) => RATEN + (1 - RATEN - PATZER) * p(theta, d);

// Echte Auswahlfrage? Karten mit falschen Antworten aus anderen Karten zählen nicht: Dort sticht
// die richtige Antwort oft heraus, auch ohne Fachwissen.
export const testbar = (it) => it.type === 'mc' && !it.form && !it.kontext && !istDynamisch(it) && it.options.length >= 4;

// Neuer Test. Vorwissen aus dem Lernmodell: Je mehr Antworten ein Lernfeld schon hat, desto
// weniger darf der Test davon abweichen.
export function neuerTest(m) {
  const vorher = {};
  for (const f of FIELDS) vorher[f.id] = { mu: m.theta[f.id] ?? START, u: ((m.n[f.id] || 0) >= 20 ? 0.8 : 1) * SIGMA_U };
  return { vorher, antworten: [] };
}

export const antwort = (test, it, richtig) => ({
  ...test,
  antworten: [...test.antworten, { id: it.id, lf: it.lf, topic: it.topic, d: testSchwierigkeit(it), richtig }],
});

// Schätzung je Lernfeld: { theta, sd }. Bei gegebenem g sind die Lernfelder unabhängig,
// deshalb lässt sich die gemeinsame Verteilung auf dem Gitter genau ausrechnen.
export function schaetzung(test) {
  const wg = ABW.map((g) => glocke(g, SIGMA_G));
  const jeLf = Object.entries(test.vorher).map(([lf, v]) => {
    const passt = GITTER.map(() => 1);
    for (const a of test.antworten) {
      if (a.lf !== lf) continue;
      GITTER.forEach((t, i) => (passt[i] *= a.richtig ? pRichtig(t, a.d) : 1 - pRichtig(t, a.d)));
    }
    // Zu jedem g: Verteilung der Kompetenz im Lernfeld als Summe, Mittel und Quadrat
    const momente = ABW.map((g) => {
      let norm = 0, z = 0, z1 = 0, z2 = 0;
      GITTER.forEach((t, i) => {
        const vor = glocke(t - v.mu - g, v.u);
        const w = vor * passt[i];
        norm += vor;
        z += w;
        z1 += w * t;
        z2 += w * t * t;
      });
      return norm > 0 && z > 0 ? { z: z / norm, m1: z1 / z, m2: z2 / z } : { z: 0, m1: 0, m2: 0 };
    });
    momente.forEach((x, i) => (wg[i] *= x.z));
    return [lf, momente];
  });
  const summe = wg.reduce((a, b) => a + b, 0);
  const out = {};
  for (const [lf, momente] of jeLf) {
    const m1 = momente.reduce((s, x, i) => s + wg[i] * x.m1, 0) / summe;
    const m2 = momente.reduce((s, x, i) => s + wg[i] * x.m2, 0) / summe;
    out[lf] = { theta: m1, sd: Math.sqrt(Math.max(0, m2 - m1 * m1)) };
  }
  return out;
}

// Wie viel eine Frage bei dieser Kompetenz verrät (Fisher-Information, ohne konstanten Faktor).
function information(theta, d) {
  const k = p(theta, d);
  const r = pRichtig(theta, d);
  return (k * (1 - k)) ** 2 / (r * (1 - r));
}

// Nächste Frage: im ungenauesten Lernfeld, möglichst ein neues Thema, Schwierigkeit passend zur
// Schätzung. meiden: IDs, die gerade erst dran waren (die Lösung wäre nur erinnert).
export function naechsteFrage(items, test, { meiden = new Set(), rnd = Math.random } = {}) {
  const gefragt = new Set(test.antworten.map((a) => a.id));
  const s = schaetzung(test);
  const zuletzt = test.antworten.at(-1)?.lf;
  const pools = {};
  for (const it of items) if (s[it.lf] && !gefragt.has(it.id) && testbar(it)) (pools[it.lf] = pools[it.lf] || []).push(it);
  const lfs = Object.keys(pools)
    .map((lf) => [lf, s[lf].sd + rnd() - (lf === zuletzt ? 25 : 0)])
    .sort((a, b) => b[1] - a[1]);
  if (!lfs.length) return null;
  const lf = lfs[0][0];
  let pool = pools[lf];
  for (const bedingung of [(it) => stufe(it), (it) => !meiden.has(it.id)]) {
    const teil = pool.filter(bedingung);
    if (teil.length) pool = teil;
  }
  const themen = test.antworten.filter((a) => a.lf === lf).map((a) => a.topic);
  const wert = (it) => information(s[lf].theta, testSchwierigkeit(it)) * 0.6 ** themen.filter((t) => t === it.topic).length;
  const beste = pool.map((it) => [wert(it) * (0.85 + 0.3 * rnd()), it]).sort((a, b) => b[0] - a[0]);
  return beste[0][1];
}

// Wie viele Fragen noch (geschätzt) und ob Schluss ist. bis: feste Anzahl („Genauer messen“).
export function stand(test, bis = 0) {
  const n = test.antworten.length;
  if (bis) return { fertig: n >= bis, rest: Math.max(0, bis - n) };
  const { min, max } = EINSTIEG;
  const offen = Object.values(schaetzung(test)).filter((x) => x.sd > EINSTIEG.ziel).length;
  const fertig = n >= max || (n >= min && !offen);
  return { fertig, rest: fertig ? 0 : Math.max(1, min - n, Math.min(offen, max - n)) };
}

// Ergebnis für die Anzeige: Chance auf eine mittelschwere Prüfungsaufgabe mit Spanne.
export function ergebnis(test) {
  const s = schaetzung(test);
  return FIELDS.map((f) => {
    const { theta, sd } = s[f.id];
    return { id: f.id, niveau: niveau(theta), von: niveau(theta - sd), bis: niveau(theta + sd), fragen: test.antworten.filter((a) => a.lf === f.id).length };
  });
}

// Ergebnis ins Lernmodell übernehmen. Themen, zu denen es schon Werte gibt, wandern mit ihrem
// Lernfeld mit. n steigt mindestens auf 8, damit einzelne Antworten danach den Test nicht gleich
// wieder überschreiben (die Schrittweite im Lernmodell hängt an n).
export function uebernehmen(m, test) {
  const { sigma, ...rest } = m; // sigma: Rest vom alten Einstufungstest
  const out = { ...rest, theta: { ...m.theta }, n: { ...m.n } };
  if (!test.antworten.length) return out;
  const s = schaetzung(test);
  for (const f of FIELDS) {
    const neu = Math.round(s[f.id].theta);
    const delta = neu - test.vorher[f.id].mu;
    for (const topic of f.topics) {
      const k = themaKey({ lf: f.id, topic });
      if (Number.isFinite(out.theta[k])) out.theta[k] = Math.round(out.theta[k] + delta);
    }
    out.theta[f.id] = neu;
    out.n[f.id] = Math.max(8, out.n[f.id] || 0);
  }
  return out;
}
