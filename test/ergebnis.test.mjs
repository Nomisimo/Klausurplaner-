import test from 'node:test';
import assert from 'node:assert/strict';
import { parseZahl, ergebnisAus, pruefe } from '../src/ergebnis.js';
import { BASIS_ITEMS } from '../src/data/basis.js';
import { FORMULAS } from '../src/data/formulas.js';

test('Zahlen in deutscher und englischer Schreibweise', () => {
  assert.equal(parseZahl('4,35'), 4.35);
  assert.equal(parseZahl('1.000'), 1000);
  assert.equal(parseZahl('2 304 000'), 2304000);
  assert.equal(parseZahl('1.234,5'), 1234.5);
  assert.equal(parseZahl('8,575'), 8.575);
  assert.equal(parseZahl('3.43'), 3.43);
  assert.ok(Number.isNaN(parseZahl('abc')));
});

test('Jede Rechenkarte im Grundbestand und jeder Generator hat ein prüfbares Ergebnis', () => {
  for (const it of BASIS_ITEMS.filter((i) => i.calc && i.type === 'card')) assert.ok(ergebnisAus(it), it.id);
  for (const f of FORMULAS) for (let i = 0; i < 20; i++) {
    const g = f.gen();
    const e = ergebnisAus({ ...g, calc: true, type: 'card' });
    assert.ok(e && Number.isFinite(e.wert), f.key + ': ' + g.a);
  }
});

test('Eingabe prüfen: Einheiten, Präfixe, Rundung, Toleranz', () => {
  const amp = { wert: 7.25, einheit: 'A' };
  assert.ok(pruefe('7,25', amp).ok);
  assert.ok(pruefe('7,2 A', amp).ok);
  assert.ok(pruefe('I = 7,25 A', amp).ok);
  assert.ok(pruefe('7250 mA', amp).ok);
  assert.ok(!pruefe('8 A', amp).ok);
  assert.match(pruefe('7,25 V', amp).hinweis, /Einheit/);
  assert.match(pruefe('7250', amp).hinweis, /Faktor 1000/);
  assert.ok(pruefe('22,2 kW', { wert: 22.2, einheit: 'kW' }).ok);
  assert.ok(pruefe('22170 W', { wert: 22.2, einheit: 'kW' }).ok);
  assert.ok(pruefe('0,086 m', { wert: 0.086, einheit: 'm' }).ok);
  assert.ok(pruefe('86 mm', { wert: 0.086, einheit: 'm' }).ok);
  assert.ok(pruefe('14,5 A', { wert: 14.49, einheit: 'A' }).ok);
  assert.ok(!pruefe('0 m', { wert: 0.086, einheit: 'm' }).ok);
  assert.ok(pruefe('2.304.000 bit/s', { wert: 2.3, einheit: 'Mbit/s' }).ok);
  assert.ok(pruefe('-8 dB', { wert: -8, einheit: 'dB' }).ok);
  assert.ok(pruefe('6.600 €', { wert: 6600, einheit: '€' }).ok);
  assert.ok(pruefe('1500', { wert: 1500, einheit: 'W', toleranz: 0 }).ok);
  assert.equal(pruefe('', amp).leer, true);
});

test('Ausdrückliches Ergebnis geht vor', () => {
  const e = ergebnisAus({ type: 'card', calc: true, a: 'irgendwas = 5 A', ergebnis: { wert: 7.2, einheit: 'A', groesse: 'I' } });
  assert.deepEqual([e.wert, e.einheit, e.groesse], [7.2, 'A', 'I']);
});
