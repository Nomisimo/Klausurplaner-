// Wiederholungen nach FSRS (ts-fsrs) und Planung der Tagesrunde.
import { fsrs, generatorParameters, createEmptyCard, Rating, State } from 'ts-fsrs';
import { FIELDS, AREAS, fieldWeight, fieldById } from './data/curriculum.js';
import { istZeichenAufgabe } from './zeichenbild.js';
import { RICHTIG_AB, TEILWEISE_AB } from './punkte.js';

export { Rating, State };

const DAY = 86400000;
const CURVE = fsrs(generatorParameters({ enable_fuzz: false }));

export function localDay(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function parseDay(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysUntil(dayStr, now = new Date()) {
  const a = parseDay(localDay(now));
  return Math.round((parseDay(dayStr) - a) / DAY);
}

// Scheduler, dessen längster Abstand vor dem Prüfungstag endet.
export function scheduler(examDay, now = new Date()) {
  const left = Math.max(1, daysUntil(examDay, now) - 1);
  // Ohne Lernschritte (Standard wären 1 und 10 Minuten): Eine neue Aufgabe, die sitzt, kommt in
  // zwei Tagen wieder statt in zehn Minuten. Sonst steht jede richtig gelöste neue Aufgabe am
  // nächsten Tag noch einmal in der Runde, und die Tagesrunde wächst schnell auf das Maximum.
  // Falsche Antworten wiederholt die Runde selbst, bis sie sitzen.
  return fsrs(generatorParameters({ enable_fuzz: true, maximum_interval: left, request_retention: 0.9, learning_steps: [], relearning_steps: [] }));
}

function toCard(s) {
  if (!s || !s.fsrs) return createEmptyCard(new Date());
  const f = s.fsrs;
  return { ...f, due: new Date(f.due), last_review: f.last_review ? new Date(f.last_review) : undefined };
}

function fromCard(c) {
  return { ...c, due: c.due.toISOString(), last_review: c.last_review ? c.last_review.toISOString() : null };
}

// Gibt den neuen Zustand zurück (fsrs-Feld plus Zusatzinfos).
export function review(stateDoc, rating, examDay, extra = {}, now = new Date()) {
  const f = scheduler(examDay, now);
  const res = f.next(toCard(stateDoc), now, rating);
  return { ...(stateDoc || {}), ...extra, fsrs: fromCard(res.card), last: now.toISOString(), lastRating: rating };
}

// Vorschau der nächsten Abstände für die vier Bewertungsknöpfe.
export function preview(stateDoc, examDay, now = new Date()) {
  const f = scheduler(examDay, now);
  const r = f.repeat(toCard(stateDoc), now);
  const out = {};
  for (const g of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]) out[g] = r[g].card.due - now;
  return out;
}

// Wann die Aufgabe wiederkommt, in Worten.
export function fmtInterval(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return `in ${Math.max(1, min)} Min.`;
  const h = Math.round(min / 60);
  if (h < 24) return `in ${h} Std.`;
  const d = Math.round(h / 24);
  if (d === 1) return 'morgen';
  if (d < 31) return `in ${d} Tagen`;
  const m = Math.round(d / 30);
  return m === 1 ? 'in 1 Monat' : `in ${m} Monaten`;
}

// Erinnerungswahrscheinlichkeit jetzt (0..1); ungesehen = 0.
export function recall(stateDoc, now = new Date()) {
  if (!stateDoc || !stateDoc.fsrs || stateDoc.fsrs.state === State.New) return 0;
  return Math.max(0, Math.min(1, CURVE.retrievability(toCard(stateDoc), now)));
}

export function grade10ToRating(p) {
  if (p < TEILWEISE_AB) return Rating.Again;
  if (p < RICHTIG_AB) return Rating.Hard;
  if (p <= 8) return Rating.Good;
  return Rating.Easy;
}

// Alle aktiven Aufgaben: Grundbestand plus eigene, ohne ausgeblendete.
export function activeItems(basis, data) {
  const own = Object.values(data.cards || {});
  const all = [...basis, ...own];
  return all
    .map((it) => {
      const s = data.state[it.id];
      return s && s.override ? { ...it, ...s.override } : it;
    })
    .filter((it) => !(data.state[it.id] && data.state[it.id].hidden));
}

// Freiwillige Aufgaben (zusatz) bleiben aus Lernplan, Tagesrunde und Prüfungsreife heraus.
export const imLernplan = (it) => !it.zusatz;

export function fieldStats(items, data, now = new Date()) {
  const out = {};
  for (const f of FIELDS) out[f.id] = { total: 0, seen: 0, recall: 0, due: 0 };
  for (const it of items) {
    const o = out[it.lf];
    if (!o) continue;
    const s = data.state[it.id];
    o.total++;
    if (s && s.fsrs) {
      o.seen++;
      if (new Date(s.fsrs.due) <= now) o.due++;
    }
    o.recall += recall(s, now);
  }
  for (const k in out) out[k].ready = out[k].total ? out[k].recall / out[k].total : 0;
  return out;
}

// Prüfungsreife je Bereich: Anteil des Stoffs, den du gerade sicher abrufst.
export function areaStats(fstats) {
  return AREAS.map((a) => {
    let tot = 0;
    let rec = 0;
    let seen = 0;
    for (const f of FIELDS) {
      if (!f.areas.includes(a.id)) continue;
      tot += fstats[f.id].total;
      rec += fstats[f.id].recall;
      seen += fstats[f.id].seen;
    }
    return { ...a, ready: tot ? rec / tot : 0, total: tot, seen };
  });
}

// Mischt Listen reihum nach Lernfeld (Interleaving).
function interleave(list) {
  const by = new Map();
  for (const it of list) {
    if (!by.has(it.lf)) by.set(it.lf, []);
    by.get(it.lf).push(it);
  }
  const groups = [...by.values()];
  const out = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) for (const g of groups) if (i < g.length) out.push(g[i]);
  return out;
}

// Qualität aus den Sternen der Nutzer (1 bis 5), vorsichtig gemittelt:
// zwei gedachte 3-Sterne-Stimmen, damit eine einzelne Bewertung nicht alles umwirft.
export function quality(it) {
  const n = it.bewertungen || 0;
  return n ? (2 * 3 + it.sterne * n) / (2 + n) : 3;
}

export function planRound(items, data, opts = {}, now = new Date()) {
  const newPerDay = opts.newPerDay ?? 12;
  const max = opts.max ?? 40;
  if (opts.noCalc) items = items.filter((it) => !it.calc);
  const today = localDay(now);
  const day = data.days[today] || {};
  const newLeft = Math.max(0, newPerDay - (day.fresh || 0));
  const endOfDay = parseDay(today).getTime() + DAY;
  const fstats = fieldStats(items, data, now);
  const prio = (it) => fieldWeight(it.lf) * (1.2 - fstats[it.lf].ready);

  const due = [];
  const fresh = [];
  for (const it of items) {
    const s = data.state[it.id];
    if (!s || !s.fsrs) fresh.push(it);
    else if (new Date(s.fsrs.due).getTime() < endOfDay) due.push(it);
  }
  due.sort((a, b) => prio(b) * (1.1 - recall(data.state[b.id], now)) - prio(a) * (1.1 - recall(data.state[a.id], now)));
  // Neue: zuerst prüfungsstarke und schwache Lernfelder; je Lernfeld erst Multiple Choice
  // zum Einstieg, dann Karten, dann offene Fragen; innerhalb davon gut bewertete zuerst.
  const order = { mc: 0, card: 1, beschriften: 1, verbinden: 1, open: 2 };
  fresh.sort((a, b) => prio(b) - prio(a) || order[a.type] - order[b.type] || quality(b) - quality(a));
  const pickNew = interleave(fresh).slice(0, newLeft);
  const pickDue = due.slice(0, Math.max(0, max - pickNew.length));
  const round = interleave([...pickDue, ...pickNew]);
  return { round, dueCount: due.length, newCount: pickNew.length, freshTotal: fresh.length };
}

// Freies Üben: Auswahl nach Lernfeld, Typ und Schwäche. Freiwillige Zeichen kommen nur unter „Symbole“.
export function practiceSet(items, data, { lf, type, weak, kind, size = 20 }, now = new Date()) {
  let list = items.filter(
    (it) => (!lf || it.lf === lf) && (!type || (type === 'zeichen' ? istZeichenAufgabe(it) : it.type === type)) && (type === 'zeichen' || imLernplan(it)) && (!kind || (kind === 'rechnen') === !!it.calc),
  );
  if (weak) {
    list = list
      .filter((it) => data.state[it.id] && data.state[it.id].fsrs)
      .sort((a, b) => recall(data.state[a.id], now) - recall(data.state[b.id], now));
  } else {
    // zufällig, gut bewertete Aufgaben kommen eher dran, freiwillige seltener
    list = list.map((it) => [Math.random() * quality(it) * (it.zusatz ? 0.5 : 1), it]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  }
  return list.slice(0, size);
}

export function topicCoverage(lfId, items, data) {
  const f = fieldById[lfId];
  const lessons = Object.values(data.lessons || {});
  const mats = Object.values(data.materials || {});
  return f.topics.map((t) => ({
    topic: t,
    items: items.filter((it) => it.lf === lfId && it.topic === t).length,
    own: lessons.filter((l) => l.lf === lfId && l.topic === t).length + mats.filter((m) => m.lf === lfId && m.topic === t).length,
  }));
}
