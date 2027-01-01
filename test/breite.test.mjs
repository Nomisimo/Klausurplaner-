import test from 'node:test';
import assert from 'node:assert/strict';
import { aufteilung } from '../src/breite.js';

test('Handy behält die Tab-Leiste, am PC gibt es Seitenleiste und mehrere Spalten', () => {
  assert.deepEqual(aufteilung(390), { leiste: false, breit: false });
  assert.deepEqual(aufteilung(899), { leiste: false, breit: false });
  assert.deepEqual(aufteilung(1000), { leiste: true, breit: false });
  for (const w of [1200, 1280, 1440, 1920]) assert.equal(aufteilung(w).breit, true, String(w));
});
