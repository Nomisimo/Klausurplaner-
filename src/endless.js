// „Einfach lernen“: liefert immer neue Aufgaben – fällige und neue aus dem Bestand nach dem
// Lernmodell, eine Rechenaufgabe mit Zufallszahlen aus dem Formelkatalog je Block und
// regelmäßig frische Fragen von Claude für das schwächste Lernfeld.
import { FORMULAS, BOOK } from './data/formulas.js';
import { BERUF, fieldById } from './data/curriculum.js';
import { fieldStats, recall } from './srs.js';
import { fieldWeight } from './data/curriculum.js';
import { naechsterBlock } from './auswahl.js';
import { modellAus, kompetenz, niveau } from './lernmodell.js';
import { getSample, freshQuestions, applyCheck } from './ai.js';
import { newId } from './store.js';
import { rechenwegAufgaben, einstreuen } from './rechenwege.js';

export function genTask(f) {
  const g = f.gen();
  return {
    id: newId('g'),
    stateId: 'f-' + f.key,
    type: 'card',
    calc: true,
    lf: f.lf,
    topic: f.topic,
    q: g.q,
    a: g.a,
    erkl: 'Rechenweg: passende Formel aus der Formelsammlung nehmen, Werte mit Einheiten einsetzen, Ergebnis sinnvoll runden und bewerten.',
    formula: f.key,
    dd: g.d || null,
    ...(g.e && Number.isFinite(g.e.wert) ? { ergebnis: { wert: g.e.wert, einheit: g.e.einheit || '' } } : {}),
    diagram: f.diagram,
    src: 'gen',
    quelle: `${f.name}: ${f.f.replace(/\n/g, '; ')}, ${BOOK}`,
  };
}

// Formel wählen: gewichtet nach Schwäche im Thema und Prüfungsgewicht, mit Zufall.
function pickFormula(data) {
  const m = modellAus(data.settings);
  const w = FORMULAS.map((f) => {
    const schwach = 1 - niveau(kompetenz(m, f.lf, f.topic));
    return fieldWeight(f.lf) * (0.3 + schwach) * (1.2 - recall(data.state['f-' + f.key]));
  });
  let x = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < FORMULAS.length; i++) if ((x -= w[i]) <= 0) return FORMULAS[i];
  return FORMULAS[FORMULAS.length - 1];
}

export function makeEndless(ctx, { noCalc }) {
  const seen = new Map(); // stateId → Block, in dem sie zuletzt kam
  let batches = 0;
  let pending = null;
  const ready = [];

  async function claudeBatch() {
    const { data, lernItems: items, store } = ctx;
    const fs = fieldStats(items, data);
    const ids = Object.keys(fs).sort((a, b) => fs[a].ready - fs[b].ready);
    const lf = ids[Math.floor(Math.random() * Math.min(3, ids.length))];
    const field = fieldById[lf];
    const known = items.filter((it) => it.lf === lf).map((it) => it.q);
    const r = await freshQuestions(field, known, { noCalc });
    const checked = await applyCheck(r);
    const out = [];
    for (const it of checked) {
      const id = newId('c');
      const card = { ...it, lf, topic: it.topic || field.topics[0], src: 'ki', created: new Date().toISOString() };
      await store.put('cards', id, card);
      out.push({ ...card, id });
    }
    return out;
  }

  return async function next() {
    batches++;
    const { data, lernItems: items } = ctx;
    // Wiederholungen und Neues gemischt, nach Lernmodell (auswahl.js). Daten frisch aus dem Speicher.
    const cur = ctx.store ? ctx.store.data : data;
    // Was in den letzten drei Blöcken kam, pausiert; danach darf es wieder, wenn FSRS es fällig nennt.
    const ausser = new Set([...seen].filter(([, b]) => batches - b < 3).map(([k]) => k));
    let out = naechsterBlock(items, cur, { groesse: noCalc ? 10 : 8, ausser, noCalc });
    // Kleiner Bestand: Pause aufheben, damit es nie leer wird
    if (!out.length) out = naechsterBlock(items, cur, { groesse: noCalc ? 10 : 8, noCalc });
    // Rechenaufgaben mit Zufallswerten und wechselnden Szenarien: eine je Block, mehr,
    // wenn nichts Neues mehr da ist. Die gehen nie aus.
    const nochNeu = items.some((it) => !cur.state[it.stateId || it.id] && (!noCalc || !it.calc));
    if (!noCalc && BERUF.rechnen) for (let i = 0; i < (nochNeu ? 1 : 3); i++) out.splice(Math.floor(Math.random() * (out.length + 1)), 0, genTask(pickFormula(cur)));
    // Rechenwege, die heute dran sind: einer je Block, auch unterwegs
    out = einstreuen(out, rechenwegAufgaben(items, cur.settings || {}, 1));
    const plan = { freshTotal: items.filter((it) => !cur.state[it.stateId || it.id]).length };
    // Alle drei Runden (oder wenn der Bestand knapp wird) neue Fragen bei Claude holen.
    const hasAi = !!(await getSample());
    if (hasAi && !pending && (batches % 3 === 1 || plan.freshTotal < 10)) {
      pending = claudeBatch()
        .then((r) => ready.push(...r))
        .catch(() => {})
        .finally(() => (pending = null));
    }
    if (out.length < 3 && pending) await pending;
    out.push(...ready.splice(0));
    for (const it of out) seen.set(it.stateId || it.id, batches);
    return out;
  };
}
