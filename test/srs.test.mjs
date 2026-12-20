import { test } from 'node:test';
import assert from 'node:assert/strict';
import { review, Rating, planRound, daysUntil, recall, grade10ToRating, activeItems, fieldStats } from '../src/srs.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

const empty = () => ({ settings: {}, state: {}, cards: {}, lessons: {}, materials: {}, days: {} });

test('ts-fsrs läuft und plant nie über den Prüfungstag hinaus', () => {
  const now = new Date(2027, 3, 20, 10);
  let s;
  for (let i = 0; i < 8; i++) s = review(s, Rating.Easy, '2027-05-11', {}, new Date(now.getTime() + i * 86400000));
  assert.ok(new Date(s.fsrs.due) < new Date(2027, 4, 11), `fällig ${s.fsrs.due}`);
});

test('Zustand ist reines JSON', () => {
  const s = review(undefined, Rating.Good, '2027-05-11');
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
  assert.ok(recall(s) > 0.5);
});

test('Tagesrunde mischt Lernfelder und begrenzt neue Aufgaben', () => {
  const d = empty();
  const r = planRound(BASIS_ITEMS, d, { newPerDay: 12 });
  assert.equal(r.newCount, 12);
  assert.ok(new Set(r.round.slice(0, 6).map((x) => x.lf)).size >= 4);
  // Energie-Lernfelder (LF 2, LF 10) kommen bei neuen Aufgaben früh dran
  assert.ok(r.round.slice(0, 12).some((x) => x.lf === 'lf10' || x.lf === 'lf2'));
});

test('Bereits heute gelernte neue Aufgaben werden abgezogen', () => {
  const d = empty();
  const k = new Date();
  const day = `${k.getFullYear()}-${String(k.getMonth() + 1).padStart(2, '0')}-${String(k.getDate()).padStart(2, '0')}`;
  d.days[day] = { n: 10, ok: 8, fresh: 10 };
  assert.equal(planRound(BASIS_ITEMS, d, { newPerDay: 12 }).newCount, 2);
});

test('Ausgeblendete Aufgaben fallen raus, Korrekturen greifen', () => {
  const d = empty();
  d.state.b001 = { hidden: true };
  d.state.b002 = { override: { q: 'Neu?', a: 'Ja' } };
  const items = activeItems(BASIS_ITEMS, d);
  assert.ok(!items.some((x) => x.id === 'b001'));
  assert.equal(items.find((x) => x.id === 'b002').q, 'Neu?');
  assert.equal(fieldStats(items, d).lf1.total, BASIS_ITEMS.filter((x) => x.lf === 'lf1').length - 1);
});

test('Punkte werden auf Bewertungen abgebildet', () => {
  assert.equal(grade10ToRating(3), Rating.Again);
  assert.equal(grade10ToRating(6), Rating.Hard);
  assert.equal(grade10ToRating(8), Rating.Good);
  assert.equal(grade10ToRating(10), Rating.Easy);
});

test('daysUntil rechnet in Kalendertagen', () => {
  assert.equal(daysUntil('2027-05-11', new Date(2027, 4, 10, 23, 30)), 1);
  assert.equal(daysUntil('2027-05-11', new Date(2026, 11, 19, 12)), 143);
});

test('Unterwegs-Modus lässt Rechenaufgaben weg, Einstieg mit Multiple Choice', () => {
  const r = planRound(BASIS_ITEMS, empty(), { newPerDay: 40, noCalc: true });
  assert.ok(r.round.length > 0 && r.round.every((x) => !x.calc));
  const first = new Map();
  for (const it of r.round) if (!first.has(it.lf)) first.set(it.lf, it.type);
  assert.ok([...first.values()].every((t) => t === 'mc'));
});

test('Gut bewertete neue Aufgaben kommen zuerst', async () => {
  const { planRound, quality } = await import('../src/srs.js');
  const mk = (id, sterne, n) => ({ id, type: 'card', lf: 'lf5', topic: 'DMX und Steuerung', q: id, a: 'x', sterne, bewertungen: n });
  const items = [mk('schlecht', 1, 4), mk('neutral'), mk('gut', 5, 3)];
  const data = { state: {}, days: {}, settings: {} };
  assert.deepEqual(planRound(items, data, { newPerDay: 3 }).round.map((i) => i.id), ['gut', 'neutral', 'schlecht']);
  assert.equal(quality(mk('x')), 3);
  assert.ok(quality(mk('y', 5, 1)) < 4);
});

test('Richtig gelöste neue Aufgabe kommt nicht am selben Tag wieder (keine Lernschritte)', () => {
  const now = new Date(2027, 0, 5, 10);
  const s = review(undefined, Rating.Good, '2027-05-11', {}, now);
  assert.ok(new Date(s.fsrs.due) - now >= 86400000, s.fsrs.due);
  const f = review(undefined, Rating.Again, '2027-05-11', {}, now);
  assert.ok(new Date(f.fsrs.due) - now >= 12 * 3600000, f.fsrs.due);
});
