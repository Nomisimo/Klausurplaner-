import test from 'node:test';
import assert from 'node:assert/strict';
import { pfadForm, pfadHandy, dekoPlaetze, RAND_PC, RAND_HANDY } from '../src/pfadlinie.js';
import { DEKO, motiveFuer, motiveImBeruf } from '../src/deko-motive.js';
import { BERUFE, fieldById } from '../src/data/curriculum.js';

const FELDER = Object.keys(fieldById);
const ARTEN = [['PC', pfadForm, RAND_PC, 120, 478], ['Handy', pfadHandy, RAND_HANDY, 84, 195]];

for (const [name, form, rand, abstand, halb] of ARTEN) {
  test(`${name}: Stationen überdecken sich nie und bleiben in der Breite`, () => {
    for (const kern of FELDER) {
      for (const start of [undefined, -rand, -50, 0, rand]) {
        for (let n = 1; n <= 20; n++) {
          const { punkte, hoehe, d } = form(n, start, true, kern);
          assert.equal(punkte.length, n);
          assert.ok(!d.includes('NaN'));
          punkte.forEach((p, i) => {
            assert.ok(Math.abs(p.x) <= rand && p.y >= 42 && p.y + 42 <= hoehe, `${kern} ${n} ${i}: ${p.x}/${p.y}`);
            for (const q of punkte.slice(i + 1)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) > abstand, `${kern} ${n} ${i}`);
          });
        }
      }
    }
  });

  test(`${name}: gleiches Lernfeld gleicher Weg, jedes andere läuft anders`, () => {
    assert.deepEqual(form(8, 0, true, 'lf1'), form(8, 0, true, 'lf1'));
    const wege = FELDER.map((kern) => form(8, 0, true, kern).punkte.map((p) => `${Math.round(p.x / 12)}`).join());
    assert.equal(new Set(wege).size, FELDER.length);
  });

  test(`${name}: Stationen verteilen sich über die Breite, nicht nur außen`, () => {
    const x = FELDER.flatMap((kern) => form(8, undefined, true, kern).punkte.map((p) => Math.abs(p.x) / rand));
    const anteil = (a, b) => x.filter((v) => v >= a && v < b).length / x.length;
    assert.ok(anteil(0, 0.5) > 0.25 && anteil(0.5, 1.01) > 0.25);
  });

  test(`${name}: Deko auf beiden Seiten, nie auf Stationen oder aufeinander`, () => {
    for (const kern of FELDER) {
      const f = form(8, 0, true, kern);
      const art = { halb, breit: name === 'PC', kern };
      const { motive } = dekoPlaetze(f, art);
      assert.deepEqual(motive, dekoPlaetze(f, art).motive);
      assert.ok(motive.filter((m) => m.x < 0).length >= 2 && motive.filter((m) => m.x > 0).length >= 2, kern);
      motive.forEach((m, i) => {
        for (const p of f.punkte) assert.ok(Math.max(Math.abs(p.x - m.x), Math.abs(p.y - m.y)) >= 42 + m.g * 0.45, kern);
        for (const q of motive.slice(i + 1)) assert.ok(Math.max(Math.abs(q.x - m.x), Math.abs(q.y - m.y)) >= (q.g + m.g) * 0.45, kern);
      });
    }
  });
}

test('der nächste Abschnitt setzt dort an, wo der letzte endet', () => {
  for (const [, form] of ARTEN) {
    const a = form(7, undefined, true, 'lf1');
    const b = form(8, a.ende, true, 'lf2');
    assert.ok(a.d.endsWith(` ${a.ende} ${a.hoehe + 60}`));
    assert.ok(b.d.startsWith(`M ${a.ende} -60 `));
  }
});

test('jedes Lernfeld hat eigene Motive, und alle sind gezeichnet', () => {
  assert.ok(BERUFE.length > 1);
  for (const lf of FELDER) for (const m of [...motiveFuer(lf), ...motiveImBeruf(lf)]) assert.ok(DEKO[m], `${lf}: ${m}`);
  assert.equal(new Set(FELDER.filter((lf) => !lf.endsWith('wiso')).map((lf) => motiveFuer(lf).join())).size, FELDER.length - 2);
});
