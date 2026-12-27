// Ablauf innerhalb einer Runde: was nach einem Fehler kommt, Etappen und die Bilanz am Ende.
// Einträge der Warteschlange sind Aufgaben. Dazu kommen zwei Kennzeichen:
//   wdh: Wiederholung in derselben Runde (kommt in leichterer Form), extra: eingeschobene sichere Aufgabe
import { recall } from './srs.js';
import { modellAus, pNeu } from './lernmodell.js';

export const MAX_WIEDERHOLUNG = 2; // so oft kommt eine nicht gewusste Aufgabe in derselben Runde wieder
export const ETAPPE = 10;
const SICHER_AB = 0.85; // Abrufwahrscheinlichkeit
const sidOf = (it) => it.stateId || it.id;
const zaehlt = (it) => !it.wdh && !it.extra;

// Nicht gewusst: nach drei bis fünf anderen Aufgaben noch einmal
export function wiederEinreihen(queue, idx, roh, rnd = Math.random) {
  const pos = Math.min(queue.length, idx + 4 + Math.floor(rnd() * 3));
  return [...queue.slice(0, pos), { ...roh, wdh: true, extra: undefined }, ...queue.slice(pos)];
}

// Zweimal in Folge nicht gewusst: als Nächstes etwas, das sitzt. Zuerst aus dem Rest der Runde,
// dann aus allem, was schon gelernt ist. Wer noch nichts kann, bekommt die leichteste neue Aufgabe.
export function sicheresVorziehen(queue, idx, items, data, { noCalc, now = new Date() } = {}) {
  const sicher = (it) => {
    const st = data.state[sidOf(it)];
    return st && st.fsrs && st.lastRating >= 3 && recall(st, now) >= SICHER_AB;
  };
  const vor = (i) => [...queue.slice(0, idx + 1), queue[i], ...queue.slice(idx + 1, i), ...queue.slice(i + 1)];
  const rest = queue.map((it, i) => [it, i]).filter(([it, i]) => i > idx && zaehlt(it));
  const da = rest.find(([it]) => sicher(it));
  if (da) return vor(da[1]);
  const inRunde = new Set(queue.map(sidOf));
  let bestes = null;
  let wert = 0;
  for (const it of items) {
    if (inRunde.has(sidOf(it)) || (noCalc && it.calc) || !sicher(it)) continue;
    const r = recall(data.state[sidOf(it)], now);
    if (r > wert) [bestes, wert] = [it, r];
  }
  if (bestes) return [...queue.slice(0, idx + 1), { ...bestes, extra: true }, ...queue.slice(idx + 1)];
  const m = modellAus(data.settings);
  const leicht = rest.filter(([it]) => !(data.state[sidOf(it)] || {}).fsrs).sort((a, b) => pNeu(m, b[0]) - pNeu(m, a[0]))[0];
  return leicht ? vor(leicht[1]) : queue;
}

// Fortschritt zählt nur die geplanten Aufgaben: Ein Fehler macht die Runde nicht länger.
export const geschafft = (queue, idx) => queue.slice(0, idx).filter(zaehlt).length;
export const geplant = (queue) => queue.filter(zaehlt).length;

// Nach wie vielen Aufgaben eine Etappe endet (ohne die letzte, da ist die Runde zu Ende)
export function etappen(n) {
  const k = Math.round(n / ETAPPE);
  return k < 2 ? [] : Array.from({ length: k - 1 }, (_, i) => Math.round((n * (i + 1)) / k));
}

// Was die Runde gebracht hat. results: { id, r, neu, wackelte } in der Reihenfolge der Antworten
export function bilanz(results) {
  const je = new Map();
  for (const x of results) je.set(x.id, [...(je.get(x.id) || []), x]);
  const b = { gesamt: je.size, ersterVersuch: 0, neuGelernt: 0, sitztJetzt: 0, zweiterAnlauf: 0, kommtWieder: 0 };
  for (const l of je.values()) {
    const erste = l[0];
    const letzte = l[l.length - 1];
    if (erste.r >= 3) b.ersterVersuch++;
    if (letzte.r === 1) b.kommtWieder++;
    else if (erste.neu) b.neuGelernt++;
    else if (erste.wackelte && erste.r >= 3) b.sitztJetzt++;
    else if (erste.r === 1) b.zweiterAnlauf++;
  }
  return b;
}
