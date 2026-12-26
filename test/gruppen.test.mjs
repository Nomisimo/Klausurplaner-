import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRUPPEN, gruppeVon } from '../src/data/gruppen.js';
import { planeRunde, verwandteNeue } from '../src/auswahl.js';
import { modellAus } from '../src/lernmodell.js';
import { review, Rating } from '../src/srs.js';

const EXAM = '2027-05-11';
const TAG = 86400000;
const spiegel = GRUPPEN.spiegel.map((id) => 'x.momo.' + id);
const mc = (id, topic) => ({ id, type: 'mc', lf: 'lf1', topic, q: id, a: 'a', options: ['a', 'b', 'c'] });
const items = [
  ...Array.from({ length: 200 }, (_, i) => mc('x.momo.fuell-' + i, 'Thema ' + (i % 20))),
  ...spiegel.map((id) => mc(id, 'Optik und Scheinwerfertypen')),
];
const leer = () => ({ state: {}, days: {}, settings: {} });
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('Gruppen: jede Aufgabe höchstens in einer, mindestens zwei je Gruppe', () => {
  const alle = Object.values(GRUPPEN).flat();
  assert.equal(new Set(alle).size, alle.length);
  for (const [k, ids] of Object.entries(GRUPPEN)) assert.ok(ids.length >= 2, k);
  assert.equal(gruppeVon({ id: 'x.momo.ax-lf1-o06' }), 'spiegel');
  assert.equal(gruppeVon({ id: 'ax-lf1-o06' }), 'spiegel');
  assert.equal(gruppeVon({ id: 'gibt-es-nicht' }), null);
});

test('Tagesrunde: nach einem Spiegel folgen die anderen in den nächsten Tagen, ohne mehr Neues', () => {
  const start = new Date(2027, 0, 5, 18);
  const d = leer();
  d.state[spiegel[0]] = review(null, Rating.Good, EXAM, {}, start);
  const eins = planeRunde(items, d, { max: 40, newPerDay: 6, examDay: EXAM }, new Date(start.getTime() + TAG), rng(1));
  assert.equal(eins.newCount, 6);
  const dran = eins.round.filter((it) => spiegel.includes(it.id) && it.id !== spiegel[0]);
  assert.equal(dran.length, 2); // höchstens zwei je Gruppe und Runde
  for (const it of dran) d.state[it.id] = review(null, Rating.Good, EXAM, {}, new Date(start.getTime() + TAG));
  const zwei = planeRunde(items, d, { max: 40, newPerDay: 6, examDay: EXAM }, new Date(start.getTime() + 2 * TAG), rng(2));
  assert.ok(zwei.round.some((it) => it.id === spiegel[3]) || dran.some((it) => it.id === spiegel[3]));
  assert.equal(new Set([...dran, ...zwei.round].map((it) => it.id).filter((id) => spiegel.includes(id) && id !== spiegel[0])).size, 3);
});

test('Verwandte: nur angefangene Gruppen, zuletzt geübte zuerst, Tagesziel 0 bleibt 0', () => {
  const m = modellAus({});
  const linsen = GRUPPEN.linsen.map((id) => mc(id, 'Optik und Scheinwerfertypen'));
  const alle = [...items, ...linsen];
  const d = leer();
  assert.deepEqual(verwandteNeue(alle, alle, 5, d, m), []);
  d.state[spiegel[0]] = review(null, Rating.Good, EXAM, {}, new Date(2027, 0, 3));
  d.state[linsen[0].id] = review(null, Rating.Good, EXAM, {}, new Date(2027, 0, 4));
  const fresh = alle.filter((it) => !d.state[it.id]);
  assert.deepEqual(verwandteNeue(alle, fresh, 3, d, m).map((b) => gruppeVon(b[0]) + b.length), ['linsen2', 'spiegel1']);
  assert.equal(planeRunde(alle, d, { newPerDay: 0, examDay: EXAM }, new Date(2027, 0, 5), rng(3)).newCount, 0);
});
