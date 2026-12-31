// Adaptive Aufgabenauswahl: was als Nächstes dran ist.
//   - Wiederholungen: FSRS sagt, was fällig ist. Gezogen wird gewichtet nach Vergessen,
//     Prüfungsgewicht und Schwäche, mit Zufall, damit ein Rückstau rotiert statt immer
//     dieselben Aufgaben oben zu lassen.
//   - Neue Aufgaben: Elo schätzt, wie wahrscheinlich du sie löst. Am liebsten um 80 %
//     (fordernd, aber machbar). Wer besser wird, bekommt schwerere (Auswahl → Karte → offen → Rechnen).
//   - Inhaltlich sortiert: kleine Themenblöcke (leicht → schwer), Grundlagen vor Aufbauthemen.
//   - Verwandtes (data/gruppen.js): Kam der Ellipsenspiegel dran, folgen die anderen Spiegel in den
//     nächsten Tagen. Das zählt zu den neuen Aufgaben des Tages, es werden nicht mehr.
//   - Feste Stufen (stufen.js): Eine neue schwere Aufgabe wartet, bis die leichtere dazu gelöst ist.
//   - Abdeckung: so viele neue pro Tag, dass alles drei Wochen vor der Prüfung einmal dran war.
import { BERUF, FIELDS, fieldById, fieldWeight } from './data/curriculum.js';
import { recall, quality, State, daysUntil, localDay, parseDay } from './srs.js';
import { gruppeVon } from './data/gruppen.js';
import { wartetIn } from './stufen.js';
import { modellAus, kompetenz, pNeu, niveau, themaKey, zeitbedarf, ZIEL_P, START } from './lernmodell.js';

const DAY = 86400000;
const PUFFER_TAGE = 21; // die letzten drei Wochen nur wiederholen
const BLOCK = 3; // Aufgaben je Themenblock
const JE_GRUPPE = 2; // verwandte neue Aufgaben je Gruppe und Runde
const ANTEIL_GRUPPEN = 0.5; // höchstens dieser Anteil der neuen Aufgaben setzt Gruppen fort

// Grundlagen vor Aufbau: Lernfelder, die ein anderes voraussetzen.
export const VORAUSSETZUNG = { lf2: ['lf1'], lf5: ['lf1'], lf8: ['lf1'], lf10: ['lf1', 'lf2'], lf7: ['lf4'], lf11: ['lf3'] };

const sidOf = (it) => it.stateId || it.id;
const gesehen = (st) => !!(st && st.fsrs);

// Kennzahlen je Thema: Anzahl, gesehen, mittlere Abrufwahrscheinlichkeit.
export function themenStats(items, data, now = new Date()) {
  const out = {};
  for (const it of items) {
    const k = themaKey(it);
    const o = (out[k] = out[k] || { lf: it.lf, topic: it.topic, total: 0, seen: 0, recall: 0 });
    o.total++;
    const st = data.state[sidOf(it)];
    if (gesehen(st)) {
      o.seen++;
      o.recall += recall(st, now);
    }
  }
  for (const o of Object.values(out)) o.r = o.seen ? o.recall / o.seen : 0;
  return out;
}

// Neue Aufgaben pro Tag. Automatisch: Rest gleichmäßig bis drei Wochen vor der Prüfung.
export function neuProTag(items, data, examDay, now = new Date()) {
  const offen = new Set(items.filter((it) => !gesehen(data.state[sidOf(it)])).map(sidOf)).size;
  const tage = Math.max(7, daysUntil(examDay, now) - PUFFER_TAGE);
  const auto = offen ? Math.max(3, Math.ceil(offen / tage)) : 0;
  const s = data.settings.newPerDay;
  const fest = Number.isFinite(s) ? s : null;
  const zielTag = new Date(parseDay(examDay).getTime() - PUFFER_TAGE * DAY);
  return { anzahl: fest ?? auto, auto, fest, offen, zielTag };
}

// Faktor < 1, solange Grundlagen fehlen (weich, nichts wird gesperrt).
function grundlagenFaktor(it, m, ts) {
  let f = 1;
  const field = fieldById[it.lf];
  const i = field ? field.topics.indexOf(it.topic) : -1;
  if (i > 0) {
    const vor = ts[`${it.lf}|${field.topics[i - 1]}`];
    const theta = m.theta[`${it.lf}|${field.topics[i - 1]}`] ?? m.theta[it.lf] ?? START;
    if (vor && vor.seen < Math.min(2, vor.total) && theta < 1050) f *= 0.6;
  }
  for (const v of VORAUSSETZUNG[it.lf] || []) {
    if ((m.theta[v] ?? START) < 950 && (m.n[v] || 0) < 5) f *= 0.7;
  }
  return f;
}

// Gewichtetes Ziehen ohne Zurücklegen (Efraimidis-Spirakis): hohes Gewicht = eher dran.
function ziehe(list, gewicht, k, rnd) {
  return list
    .map((x) => [Math.pow(rnd() || 1e-9, 1 / Math.max(1e-6, gewicht(x))), x])
    .sort((a, b) => b[0] - a[0])
    .slice(0, k)
    .map((x) => x[1]);
}

export function gewichtNeu(it, m, ts) {
  const pr = pNeu(m, it);
  // Zu leicht: fällt sanft ab. Zu schwer: je schwerer, desto seltener, und zwar im Verhältnis. So bekommen
  // auch Anfänger, für die noch fast alles zu schwer ist, zuerst das Leichteste statt irgendetwas.
  const zuSchwer = 400 * Math.log10(ZIEL_P / (1 - ZIEL_P) / (pr / (1 - pr)));
  const passt = pr >= ZIEL_P ? Math.exp(-(((pr - ZIEL_P) / 0.12) ** 2)) : 10 ** (-zuSchwer / 250);
  const t = ts[themaKey(it)];
  const abdeckung = 0.5 + (t ? 1 - t.seen / t.total : 1); // kaum gesehene Themen zuerst
  const pruefung = Math.sqrt(fieldWeight(it.lf));
  const sterne = Math.sqrt(quality(it) / 3);
  return 0.002 + passt * abdeckung * pruefung * sterne * grundlagenFaktor(it, m, ts);
}

export function gewichtFaellig(it, st, m, now) {
  const r = recall(st, now);
  const ueber = Math.max(0, (now - new Date(st.fsrs.due)) / DAY);
  const lernt = st.fsrs.state === State.Learning || st.fsrs.state === State.Relearning;
  const dringend = 1 - r + Math.min(ueber, 10) * 0.05 + (lernt ? 0.3 : 0);
  const schwach = 1 + (1 - niveau(kompetenz(m, it.lf, it.topic))) * 0.5;
  return 0.05 + dringend * Math.sqrt(fieldWeight(it.lf)) * schwach;
}

// Neue Aufgaben in Themenblöcken: erst Themen ziehen, dann bis zu BLOCK Aufgaben je Thema,
// im Block von leicht nach schwer.
function neueInBloecken(fresh, k, m, ts, rnd) {
  if (k <= 0 || !fresh.length) return [];
  const w = new Map(fresh.map((it) => [it, gewichtNeu(it, m, ts)]));
  const byTopic = new Map();
  for (const it of fresh) {
    const key = themaKey(it);
    if (!byTopic.has(key)) byTopic.set(key, []);
    byTopic.get(key).push(it);
  }
  const topicW = new Map([...byTopic].map(([key, list]) => [key, Math.max(...list.map((x) => w.get(x)))]));
  const bloecke = [];
  let n = 0;
  const reihenfolge = ziehe([...byTopic.keys()], (key) => topicW.get(key), byTopic.size, rnd);
  for (const key of reihenfolge) {
    if (n >= k) break;
    const nimm = ziehe(byTopic.get(key), (x) => w.get(x), Math.min(BLOCK, k - n), rnd);
    nimm.sort((a, b) => pNeu(m, b) - pNeu(m, a));
    bloecke.push(nimm);
    n += nimm.length;
  }
  return bloecke;
}

// Angefangene Gruppen fortsetzen: neue Aufgaben, zu denen schon eine verwandte bekannt ist.
// Zuletzt geübte Gruppen zuerst, je Gruppe von leicht nach schwer. Je Gruppe ein Block.
export function verwandteNeue(items, fresh, k, data, m) {
  const zuletzt = new Map();
  for (const it of items) {
    const g = gruppeVon(it);
    const st = g && data.state[sidOf(it)];
    if (!gesehen(st)) continue;
    const t = new Date(st.last || st.fsrs.last_review || 0).getTime() || 0;
    zuletzt.set(g, Math.max(zuletzt.get(g) || 0, t));
  }
  const offen = new Map();
  for (const it of fresh) {
    const g = gruppeVon(it);
    if (!zuletzt.has(g)) continue;
    if (!offen.has(g)) offen.set(g, []);
    offen.get(g).push(it);
  }
  const bloecke = [];
  let rest = k;
  for (const g of [...offen.keys()].sort((a, b) => zuletzt.get(b) - zuletzt.get(a))) {
    if (rest <= 0) break;
    const block = offen
      .get(g)
      .sort((a, b) => pNeu(m, b) - pNeu(m, a))
      .slice(0, Math.min(JE_GRUPPE, rest));
    bloecke.push(block);
    rest -= block.length;
  }
  return bloecke;
}

// Reihenfolge der Runde: zum Aufwärmen zwei sichere Wiederholungen, dann Themenblöcke mit
// Wiederholungen dazwischen (Interleaving), am Ende etwas Sicheres.
function mische(wdh, bloecke, data, now) {
  const r = (it) => recall(data.state[sidOf(it)], now);
  const rest = [...wdh];
  const aufwaermen = [...rest].sort((a, b) => r(b) - r(a)).slice(0, Math.min(2, rest.length));
  for (const a of aufwaermen) rest.splice(rest.indexOf(a), 1);
  const schluss = rest.length > 4 ? [...rest].sort((a, b) => r(b) - r(a))[0] : null;
  if (schluss) rest.splice(rest.indexOf(schluss), 1);
  const out = [...aufwaermen];
  const proLuecke = bloecke.length ? Math.ceil(rest.length / (bloecke.length + 1)) : rest.length;
  out.push(...rest.splice(0, proLuecke));
  for (const b of bloecke) {
    out.push(...b);
    out.push(...rest.splice(0, proLuecke));
  }
  out.push(...rest);
  if (schluss) out.push(schluss);
  // nie zweimal dieselbe Aufgabe (gleiche stateId) direkt hintereinander
  const seen = new Set();
  return out.filter((it) => !seen.has(sidOf(it)) && seen.add(sidOf(it)));
}

// Tagesrunde. Mit opts.minuten so viele Aufgaben, wie in die Zeit passen (nach Zielzeit je Aufgabe),
// sonst bis opts.max Aufgaben.
export function planeRunde(items, data, opts = {}, now = new Date(), rnd = Math.random) {
  if (!opts.minuten) return rundeBis(items, data, opts, now, rnd);
  const m = modellAus(data.settings);
  const dauer = (it) => zeitbedarf(it, data.state[sidOf(it)], m);
  const budget = opts.minuten * 60;
  let max = Math.min(80, Math.max(5, Math.round(budget / 40)));
  let beste = null;
  // Die Auswahl ist zufällig, deshalb ein paar Versuche: Der Plan, der der Zeit am nächsten kommt, gilt.
  for (let i = 0; i < 6; i++) {
    const plan = rundeBis(items, data, { ...opts, max }, now, rnd);
    plan.sekunden = plan.round.reduce((s, it) => s + dauer(it), 0);
    const daneben = Math.abs(plan.sekunden - budget);
    if (!beste || daneben < Math.abs(beste.sekunden - budget)) beste = plan;
    // passt, oder mehr gibt es heute nicht
    if (daneben <= budget * 0.1 || (plan.sekunden < budget && (plan.round.length < max || max === 80))) break;
    max = Math.max(5, Math.min(80, Math.round((max * budget) / Math.max(1, plan.sekunden))));
  }
  return beste;
}

function rundeBis(items, data, opts = {}, now = new Date(), rnd = Math.random) {
  const max = opts.max ?? 40;
  if (opts.noCalc) items = items.filter((it) => !it.calc);
  const m = modellAus(data.settings);
  const today = localDay(now);
  const day = data.days[today] || {};
  const ziel = opts.newPerDay ?? neuProTag(items, data, opts.examDay || BERUF.examDay, now).anzahl;
  const newLeft = Math.max(0, ziel - (day.fresh || 0));
  const endOfDay = parseDay(today).getTime() + DAY;
  const ts = themenStats(items, data, now);

  const due = [];
  const fresh = [];
  const ids = new Set();
  for (const it of items) {
    const sid = sidOf(it);
    if (ids.has(sid)) continue; // Varianten mit gemeinsamem Lernstand nur einmal
    ids.add(sid);
    const st = data.state[sid];
    if (!gesehen(st)) fresh.push(it);
    else if (new Date(st.fsrs.due).getTime() < endOfDay) due.push(it);
  }
  const wartet = wartetIn(items, data.state);
  const bereit = fresh.filter((it) => !wartet(it));
  // Mindestens 30 % neue, solange das Tagesziel nicht erreicht ist, damit ein Rückstau
  // nicht alles Neue verdrängt.
  const nNeu = Math.min(newLeft, bereit.length, Math.max(Math.ceil(max * 0.3), max - due.length));
  const verwandt = verwandteNeue(items, bereit, Math.ceil(nNeu * ANTEIL_GRUPPEN), data, m);
  const schon = new Set(verwandt.flat());
  const bloecke = [...verwandt, ...neueInBloecken(bereit.filter((it) => !schon.has(it)), nNeu - schon.size, m, ts, rnd)];
  const nNeuEcht = bloecke.reduce((s, b) => s + b.length, 0);
  const wdh = ziehe(due, (it) => gewichtFaellig(it, data.state[sidOf(it)], m, now), Math.max(0, max - nNeuEcht), rnd);
  const round = mische(wdh, bloecke, data, now);
  return { round, dueCount: due.length, newCount: nNeuEcht, freshTotal: fresh.length, ziel };
}

// „Einfach lernen“ und Themen-Übung: nächster Block, Wiederholungen und Neues gemischt,
// ohne Tagesgrenze für Neues. ausser: Set bereits gezeigter stateIds.
export function naechsterBlock(items, data, { groesse = 8, ausser = new Set(), noCalc } = {}, now = new Date(), rnd = Math.random) {
  if (noCalc) items = items.filter((it) => !it.calc);
  const m = modellAus(data.settings);
  const ts = themenStats(items, data, now);
  const pool = items.filter((it) => !ausser.has(sidOf(it)));
  const due = [];
  const fresh = [];
  const ids = new Set();
  for (const it of pool) {
    const sid = sidOf(it);
    if (ids.has(sid)) continue;
    ids.add(sid);
    const st = data.state[sid];
    if (!gesehen(st)) fresh.push(it);
    else if (new Date(st.fsrs.due) <= now) due.push(it);
  }
  const wartet = wartetIn(items, data.state);
  const bereit = fresh.filter((it) => !wartet(it));
  const nWdh = Math.min(due.length, Math.max(Math.ceil(groesse / 2), groesse - bereit.length));
  const wdh = ziehe(due, (it) => gewichtFaellig(it, data.state[sidOf(it)], m, now), nWdh, rnd);
  const bloecke = neueInBloecken(bereit, groesse - wdh.length, m, ts, rnd);
  let out = mische(wdh, bloecke, data, now);
  // Alles gesehen und nichts fällig: die unsichersten Aufgaben vorziehen.
  if (out.length < groesse) {
    const rest = pool.filter((it) => !out.includes(it) && gesehen(data.state[sidOf(it)]));
    out = out.concat(ziehe(rest, (it) => 0.05 + 1 - recall(data.state[sidOf(it)], now), groesse - out.length, rnd));
  }
  return out;
}

// Empfehlungen für die Startseite (Recherche 5.1).
export function empfehlungen(items, data, now = new Date()) {
  const m = modellAus(data.settings);
  const ts = themenStats(items, data, now);
  const out = [];
  // 1. Grundlagen-Blocker: schwaches Grundlagenthema, auf dem Aufbauthemen stehen
  for (const f of FIELDS) {
    for (let i = 0; i < f.topics.length - 1; i++) {
      const key = `${f.id}|${f.topics[i]}`;
      const t = ts[key];
      if (!t || (m.n[key] || 0) < 3) continue;
      const theta = m.theta[key] ?? START;
      const aufbau = f.topics.slice(i + 1).some((x) => ts[`${f.id}|${x}`] && ts[`${f.id}|${x}`].seen > 0);
      if (theta < 950 && aufbau) out.push({ art: 'grundlage', lf: f.id, topic: f.topics[i], wert: theta, text: `Grundlage festigen: ${f.topics[i]}`, info: 'Darauf bauen weitere Themen auf, und es sitzt noch nicht.' });
    }
  }
  // 2. Vergessens-Warnung: Abrufwahrscheinlichkeit unter 80 %
  for (const t of Object.values(ts)) {
    if (t.seen >= 3 && t.r < 0.8) out.push({ art: 'vergessen', lf: t.lf, topic: t.topic, wert: t.r, text: `Wiederholen: ${t.topic}`, info: `Du erinnerst gerade etwa ${Math.round(t.r * 100)} %.` });
  }
  // 3. Tempo: sicher, aber langsam
  for (const [key, ratio] of Object.entries(m.tempo || {})) {
    const theta = m.theta[key];
    const t = ts[key];
    if (t && theta > 1100 && ratio > 1.2) out.push({ art: 'tempo', lf: t.lf, topic: t.topic, wert: ratio, text: `Tempo üben: ${t.topic}`, info: 'Du kannst es, brauchst aber länger als andere. In der Prüfung zählt auch die Zeit.' });
  }
  const rang = { grundlage: 0, vergessen: 1, tempo: 2 };
  out.sort((a, b) => rang[a.art] - rang[b.art] || (a.art === 'tempo' ? b.wert - a.wert : a.wert - b.wert));
  return out;
}

// Kompetenz je Lernfeld für die Anzeige.
export function kompetenzen(data) {
  const m = modellAus(data.settings);
  return FIELDS.map((f) => ({ id: f.id, theta: m.theta[f.id] ?? START, n: m.n[f.id] || 0, niveau: niveau(m.theta[f.id] ?? START) }));
}

// Lernweg (Lerngraph): empfohlene Reihenfolge der Themen. Lernfelder nach ihren
// Voraussetzungen sortiert (z. B. LF 1 vor LF 2, 5, 8 und 10), innerhalb eines Lernfelds die
// Themen in der Reihenfolge des Rahmenlehrplans. Je Thema: Stand und ob es „dran“ ist.
// Für die Anzeige als Pfad; die Auswahl oben nutzt dieselbe Ordnung als weiche Gewichtung.
export function lernweg(items, data, now = new Date()) {
  const m = modellAus(data.settings);
  const ts = themenStats(items, data, now);
  const fertig = new Set();
  const order = [];
  const rest = [...FIELDS];
  while (rest.length) {
    const i = rest.findIndex((f) => (VORAUSSETZUNG[f.id] || []).every((v) => fertig.has(v)));
    const f = rest.splice(i < 0 ? 0 : i, 1)[0];
    fertig.add(f.id);
    order.push(f);
  }
  return order.map((f) => ({
    lf: f.id,
    voraussetzung: VORAUSSETZUNG[f.id] || [],
    themen: f.topics.map((topic, i) => {
      const t = ts[`${f.id}|${topic}`] || { total: 0, seen: 0, r: 0 };
      const theta = m.theta[`${f.id}|${topic}`] ?? m.theta[f.id] ?? START;
      return { topic, nach: i ? f.topics[i - 1] : null, aufgaben: t.total, gesehen: t.seen, erinnern: t.r, niveau: niveau(theta), sitzt: t.total > 0 && t.seen >= t.total * 0.8 && theta >= 1050 };
    }),
  }));
}
