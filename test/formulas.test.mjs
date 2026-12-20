import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORMULAS, ITEM_FORMULA, formulaByKey } from '../src/data/formulas.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

test('Jeder Generator liefert Frage und Lösung ohne NaN', () => {
  for (const f of FORMULAS) {
    for (let i = 0; i < 50; i++) {
      const g = f.gen();
      assert.ok(g.q && g.a, f.key);
      assert.ok(!/NaN|undefined|Infinity/.test(g.q + g.a), `${f.key}: ${g.a}`);
    }
  }
});

test('Formelzuordnungen zeigen auf vorhandene Formeln und Aufgaben', () => {
  const ids = new Set(BASIS_ITEMS.map((x) => x.id));
  for (const [id, key] of Object.entries(ITEM_FORMULA)) {
    assert.ok(ids.has(id), id);
    assert.ok(formulaByKey[key], key);
  }
});

test('Spannungsfall Drehstrom bezieht sich im Generator auf 400 V', () => {
  const f = formulaByKey.du3;
  for (let i = 0; i < 20; i++) assert.match(f.gen().a, /400 V/);
});

// Ein Schaubild darf nur Werte zeigen, die schon in der Frage stehen.
function leaks(q, d) {
  return Object.values(d || {}).filter((v) => v && !q.includes(v));
}

test('Schaubilder verraten keine Lösung (feste Aufgaben)', () => {
  for (const it of BASIS_ITEMS) if (it.dd) assert.deepEqual(leaks(it.q, it.dd), [], it.id);
});

test('Schaubilder verraten keine Lösung (Zufallsaufgaben)', () => {
  for (const f of FORMULAS) {
    for (let i = 0; i < 50; i++) {
      const g = f.gen();
      assert.deepEqual(leaks(g.q, g.d), [], `${f.key}: ${g.q}`);
    }
  }
});

test('Generatoren: mehrere Szenarien, Ergebnis als Zahl', () => {
  let mehrere = 0;
  for (const f of FORMULAS) {
    const anfaenge = new Set();
    for (let i = 0; i < 60; i++) {
      const g = f.gen();
      anfaenge.add(g.q.slice(0, 20));
      if (g.e) assert.ok(Number.isFinite(g.e.wert), `${f.key}: ${g.q}`);
    }
    if (anfaenge.size > 1) mehrere++;
  }
  assert.ok(mehrere >= 18, `nur ${mehrere} Formeln mit mehreren Fragestellungen`);
});
