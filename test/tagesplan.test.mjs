import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tagesaufgaben, festhalten, abhaken } from '../src/tagesplan.js';
import { genItem, RECHENWEGE } from '../src/rechenwege.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

const opts = { examDay: '2027-05-11' };
const heute = new Date(2027, 0, 10, 12);
const morgen = new Date(2027, 0, 11, 12);
const leer = () => ({ settings: { newPerDay: 20 }, state: {}, days: {} });
const mache = (data, it) => Object.assign(data.settings, abhaken(data.settings, it, heute));

test('Tagesaufgaben: nach einem Teil bleiben genau die übrigen, am Ende ist das Tagesziel geschafft', () => {
  const d = leer();
  const a = tagesaufgaben(BASIS_ITEMS, d, opts, heute);
  const n = a.round.length;
  assert.ok(n > 5 && !a.fertig && !a.angefangen);
  Object.assign(d.settings, festhalten(d.settings, a.round, heute));
  a.round.slice(0, 4).forEach((it) => mache(d, it));
  mache(d, a.round[0]); // Wiederholung zählt nicht doppelt
  const b = tagesaufgaben(BASIS_ITEMS, d, opts, heute);
  assert.deepEqual(b.round.map((x) => x.id), a.round.slice(4).map((x) => x.id));
  assert.deepEqual([b.erledigt, b.gesamt, b.angefangen, b.fertig], [4, n, true, false]);
  assert.equal(festhalten(d.settings, b.round, heute), null, 'Plan bleibt beim Weitermachen');
  b.round.forEach((it) => mache(d, it));
  const c = tagesaufgaben(BASIS_ITEMS, d, opts, heute);
  assert.deepEqual([c.round.length, c.fertig], [0, true]);
  const m = tagesaufgaben(BASIS_ITEMS, d, opts, morgen);
  assert.ok(m.round.length > 0 && !m.fertig && m.erledigt === 0, 'morgen neu geplant');
});

test('Tagesaufgaben: erzeugte Rechenwege, ausgeblendete Aufgaben und Unterwegs', () => {
  const d = leer();
  const rw = genItem(RECHENWEGE[0]);
  const calc = BASIS_ITEMS.find((x) => x.calc);
  const [x, y] = BASIS_ITEMS.filter((i) => !i.calc);
  Object.assign(d.settings, festhalten(d.settings, [rw, calc, x, y], heute));
  const ohneY = BASIS_ITEMS.filter((i) => i !== y);
  const a = tagesaufgaben(ohneY, d, opts, heute);
  assert.deepEqual(a.round.map((i) => i.stateId || i.id), [rw.stateId, calc.stateId || calc.id, x.stateId || x.id]);
  mache(d, a.round[0]); // neue Zahlen, gleicher Rechenweg
  mache(d, x);
  d.settings.onTheGo = true;
  const b = tagesaufgaben(ohneY, d, opts, heute);
  assert.deepEqual([b.round.length, b.zurueckgestellt, b.fertig], [0, 1, false]);
  mache(d, calc);
  assert.ok(tagesaufgaben(ohneY, d, opts, heute).fertig);
});
