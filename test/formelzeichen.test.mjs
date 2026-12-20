import test from 'node:test';
import assert from 'node:assert/strict';
import { fz } from '../src/formelzeichen.js';

test('Formelzeichen: Mal, geteilt, Potenzen, Wurzel, Vergleich', () => {
  assert.equal(fz('I = P / U'), 'I = P ÷ U');
  assert.equal(fz('P = U*I'), 'P = U · I');
  assert.equal(fz('A = d^2 * π / 4'), 'A = d² · π ÷ 4');
  assert.equal(fz('10^-3'), '10⁻³');
  assert.equal(fz('sqrt(3) * 400 V'), '√(3) · 400 V');
  assert.equal(fz('x <= 5 und y >= 2'), 'x ≤ 5 und y ≥ 2');
});

test('Formelzeichen: Einheiten, Brüche ohne Leerzeichen und Links bleiben', () => {
  assert.equal(fz('v in m/s und km/h'), 'v in m/s und km/h');
  assert.equal(fz('1/R = 1/R₁ + 1/R₂'), '1/R = 1/R₁ + 1/R₂');
  assert.equal(fz('Siehe https://a.de/x / y'), 'Siehe https://a.de/x / y');
  assert.equal(fz('2^(32 − Präfix)'), '2^(32 − Präfix)');
  assert.equal(fz(undefined), undefined);
});
