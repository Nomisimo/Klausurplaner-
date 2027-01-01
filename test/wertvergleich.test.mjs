import test from 'node:test';
import assert from 'node:assert/strict';
import { istWertKarte, wertVergleich, wertNote } from '../src/wertvergleich.js';

const karte = (q, a) => ({ type: 'card', q, a });
const pegel = karte('Wie ändert sich der Pegel bei doppelter Entfernung?', 'Er sinkt um 6 dB.');

test('Nur Karten, deren Antwort ein Wert oder Kürzel ist', () => {
  assert.ok(istWertKarte(pegel));
  assert.ok(istWertKarte(karte('Wie lang ist die Ruhezeit?', '11 Stunden.')));
  assert.ok(!istWertKarte({ ...pegel, type: 'open' }));
  assert.ok(!istWertKarte(karte('Was macht ein RCD?', 'Er schaltet bei Differenzstrom ab, höchstens nach 0,3 s.')));
});

test('Wert, Einheit und Schreibweise', () => {
  for (const x of ['6 dB', '6', 'sechs Dezibel', '6db', 'um 6 dB leiser']) assert.equal(wertVergleich(x, pegel), true, x);
  for (const x of ['60 dB', '3 dB', '6 oder 60 dB', 'weniger', '6 V']) assert.equal(wertVergleich(x, pegel), false, x);
  assert.equal(wertVergleich('1,2 m', karte('Wie breit?', '1,20 m')), true);
  assert.equal(wertVergleich('120 cm', karte('Wie breit?', '1,20 m')), true);
  assert.equal(wertVergleich('1 h', karte('Wie lang?', '60 Minuten')), true);
  assert.equal(wertVergleich('50 A', karte('Ab welchem Strom?', 'über 50 mA')), false);
  assert.equal(wertVergleich('120 V und 50 V', karte('AC und DC?', '50 V AC und 120 V DC.')), false);
});

test('Kürzel und Formeln', () => {
  assert.equal(wertVergleich('7ff', karte('2047 hexadezimal?', '7FF')), true);
  assert.equal(wertVergleich('7EF', karte('2047 hexadezimal?', '7FF')), false);
  assert.equal(wertVergleich('lx', karte('Einheit?', 'Lux')), true);
  assert.equal(wertVergleich('Ib <= In <= Iz', karte('Bedingung?', 'I_b ≤ I_n ≤ I_z.')), true);
  assert.equal(wertVergleich('In ≥ Ib', karte('Bedingung?', 'I_b ≤ I_n ≤ I_z.')), null);
  assert.equal(wertNote('6 dB', pegel).punkte, 10);
  assert.equal(wertNote('egal', { type: 'open', q: 'Warum?', a: '6 dB' }), null);
});
