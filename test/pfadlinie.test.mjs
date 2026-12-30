import test from 'node:test';
import assert from 'node:assert/strict';
import { pfadForm } from '../src/pfadlinie.js';

test('Stationen überdecken sich nie und bleiben in der Breite', () => {
  for (const start of [-390, -250, 0, 250, 390]) {
    for (let n = 1; n <= 20; n++) {
      const { punkte, hoehe } = pfadForm(n, start, true);
      assert.equal(punkte.length, n);
      punkte.forEach((p, i) => {
        assert.ok(Math.abs(p.x) <= 390 && p.y >= 42 && p.y + 42 <= hoehe);
        for (const q of punkte.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > 120);
      });
    }
  }
});

test('der nächste Abschnitt beginnt auf der Seite, auf der der letzte endet', () => {
  let start;
  for (const n of [8, 5, 6, 7, 9, 10]) {
    const f = pfadForm(n, start, true);
    if (start !== undefined) assert.ok(start === 0 ? f.punkte[0].x === 0 : Math.sign(f.punkte[0].x) === Math.sign(start));
    assert.ok(!Object.is(f.ende, NaN) && !f.d.includes('NaN'));
    start = f.ende;
  }
});
