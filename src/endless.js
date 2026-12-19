// „Einfach lernen“: liefert immer neue Aufgaben – fällige und neue aus dem Bestand,
// Rechenaufgaben mit Zufallszahlen aus dem Formelkatalog und regelmäßig frische
// Fragen von Claude für das schwächste Lernfeld.
import { FORMULAS, BOOK } from './data/formulas.js';
import { fieldById } from './data/curriculum.js';
import { planRound, fieldStats, recall } from './srs.js';
import { fieldWeight } from './data/curriculum.js';
import { getSample, freshQuestions, applyCheck } from './ai.js';
import { newId } from './store.js';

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
    diagram: f.diagram,
    src: 'gen',
    quelle: `${f.name}: ${f.f}, ${BOOK}`,
  };
}

// Formel wählen: schwache und prüfungswichtige zuerst, mit etwas Zufall.
function pickFormula(data) {
  const scored = FORMULAS.map((f) => ({ f, s: fieldWeight(f.lf) * (1.2 - recall(data.state['f-' + f.key])) * (0.6 + Math.random()) }));
  scored.sort((a, b) => b.s - a.s);
  return scored[0].f;
}

export function makeEndless(ctx, { noCalc }) {
  const seen = new Set();
  let batches = 0;
  let pending = null;
  const ready = [];

  async function claudeBatch() {
    const { data, items, store } = ctx;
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
    const { data, items } = ctx;
    const pool = items.filter((it) => !seen.has(it.id) && (!noCalc || !it.calc));
    const plan = planRound(pool, data, { newPerDay: 1000, max: noCalc ? 10 : 7 });
    const out = plan.round.slice(0, noCalc ? 10 : 7);
    if (!noCalc) for (let i = 0; i < 3; i++) out.splice(Math.floor(Math.random() * (out.length + 1)), 0, genTask(pickFormula(data)));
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
    for (const it of out) seen.add(it.id);
    return out;
  };
}
