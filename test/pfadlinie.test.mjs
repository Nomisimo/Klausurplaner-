import test from 'node:test';
import assert from 'node:assert/strict';
import { pfadForm, pfadHandy, RAND_PC, RAND_HANDY } from '../src/pfadlinie.js';
import { MOTIVE } from '../src/antje/motive.js';
import { readFile } from 'node:fs/promises';
import { fieldById } from '../src/data/curriculum.js';

const FELDER = Object.keys(fieldById);
const ARTEN = [['PC', pfadForm, RAND_PC, 120], ['Handy', pfadHandy, RAND_HANDY, 84]];

for (const [name, form, rand, abstand] of ARTEN) {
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

  test(`${name}: ein bis zwei Szenen je Abschnitt, nie auf Stationen oder auf der Linie`, () => {
    for (const kern of FELDER) {
      for (const n of [3, 5, 6, 7, 8, 10]) {
        const f = form(n, 0, true, kern);
        assert.ok(f.szenen.length >= 1 && f.szenen.length <= 2, `${kern} ${n}: ${f.szenen.length}`);
        for (const s of f.szenen) {
          for (const p of f.punkte) assert.ok(Math.max(Math.abs(p.x - s.x), Math.abs(p.y - s.y)) >= 36 + s.g * 0.45, `${kern} ${n}`);
          for (const p of f.spur) assert.ok(Math.max(Math.abs(p.x - s.x), Math.abs(p.y - s.y)) >= s.g * 0.45, `${kern} ${n} Linie`);
        }
      }
    }
  });
}

test('der nächste Abschnitt setzt dort an, wo der letzte endet', () => {
  for (const [, form] of ARTEN) {
    const a = form(7, undefined, true, 'lf1');
    const b = form(8, a.ende, true, 'lf2');
    assert.ok(a.d.endsWith(` ${a.ende} ${a.hoehe + 22}`));
    assert.ok(b.d.startsWith(`M ${a.ende} 8 `));
  }
});

test('jedes Lernfeld hat zwei eigene Szenen, und die Motive gibt es', async () => {
  const text = await readFile(new URL('../src/bilder.js', import.meta.url), 'utf8');
  const block = text.slice(text.indexOf('PFAD_SZENEN'));
  for (const lf of FELDER) {
    const zeile = block.match(new RegExp(`\\b${lf}: \\[(.*)\\]`));
    assert.ok(zeile, lf);
    const motive = zeile[1].split(',').map((m) => m.trim().replace(/'/g, ''));
    assert.equal(new Set(motive).size, 2, lf);
    for (const m of motive) assert.ok(MOTIVE[m], `${lf}: ${m}`);
  }
});
