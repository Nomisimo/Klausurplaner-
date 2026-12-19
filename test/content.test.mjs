import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASIS_ITEMS, BASIS_LESSON_LIST } from '../src/data/basis.js';
import { FIELDS } from '../src/data/curriculum.js';

test('Ids sind eindeutig', () => {
  const ids = BASIS_ITEMS.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('Jede Aufgabe gehört zu einem Lernfeld und einem Lehrplan-Thema und hat eine Erklärung', () => {
  for (const it of BASIS_ITEMS) {
    const f = FIELDS.find((x) => x.id === it.lf);
    assert.ok(f, it.id);
    assert.ok(f.topics.includes(it.topic), `${it.id}: Thema "${it.topic}" fehlt in ${f.id}`);
    assert.ok(it.q && it.a, it.id);
    assert.ok(it.erkl, `${it.id}: Erklärung fehlt`);
    assert.ok(it.quelle, `${it.id}: Quelle fehlt`);
    if (it.type === 'mc') assert.ok(it.options.length === 4 && it.options.includes(it.a), it.id);
  }
});

test('Jedes Lernfeld hat eine Lektion und Aufgaben', () => {
  for (const f of FIELDS) {
    assert.ok(BASIS_LESSON_LIST.some((l) => l.lf === f.id), f.id);
    assert.ok(BASIS_ITEMS.filter((x) => x.lf === f.id).length >= 5, f.id);
  }
});

test('Rechenbeispiel Spannungsfall Drehstrom bezieht sich auf 400 V', () => {
  const du = (Math.sqrt(3) * 50 * 32) / (56 * 6);
  assert.ok(Math.abs(du - 8.25) < 0.01);
  assert.ok(Math.abs((du / 400) * 100 - 2.06) < 0.01);
});
