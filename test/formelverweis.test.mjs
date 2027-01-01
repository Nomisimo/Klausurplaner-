import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMELSAMMLUNG } from '../src/data/formelsammlung.js';
import { FORMULAS } from '../src/data/formulas.js';
import { RECHENWEGE, rechenwegVon } from '../src/data/rechenwege.js';
import { FORMEL_ZU, eintragZuWeg, formelEintrag, seiteVonEintrag } from '../src/formelverweis.js';
import { blattDaten } from '../src/arbeitsblatt.js';

test('Jeder Rechenweg und jede Übungsformel führt zu einem Eintrag', () => {
  for (const r of RECHENWEGE) assert.ok(eintragZuWeg(r), r.key);
  for (const x of FORMULAS) assert.ok(formelEintrag({ id: 'x', calc: true, formula: x.key }), x.key);
});

test('Zuordnung von Hand: Eintrag vorhanden, jede Aufgabe einmal und ohne eigenen Rechenweg', () => {
  const ids = Object.values(FORMEL_ZU).flat();
  assert.equal(new Set(ids).size, ids.length);
  for (const k of Object.keys(FORMEL_ZU)) assert.ok(FORMELSAMMLUNG.some((e) => e.key === k), k);
  for (const id of ids) assert.equal(rechenwegVon({ id }), null, id);
});

test('Nur Rechenaufgaben bekommen den Verweis, eigene Seite geht vor', () => {
  assert.equal(formelEintrag({ id: 'w', type: 'card', formula: 'ohm' }), null);
  assert.equal(formelEintrag({ id: 'w', calc: true }), null);
  const e = formelEintrag({ id: 'w', calc: true, rechenweg: 'spannungsfall' });
  assert.equal(seiteVonEintrag({}, e), '134');
  assert.equal(seiteVonEintrag({ formulaPages: { 'rw-spannungsfall': '99' } }, e), '99');
});

test('Zahlen umwandeln: Eintrag auch bei offenen Fragen, Auswahl und wenn der Auftrag nur in der Ausgangslage steht', () => {
  const key = (it) => (formelEintrag({ id: 'x', type: 'open', ...it }) || {}).key;
  assert.equal(key({ kontext: 'Wandeln Sie die Dezimalzahlen in Binärzahlen um.', q: '25' }), 'zahlensysteme');
  assert.equal(key({ type: 'mc', q: 'Wie lautet die Dezimalzahl 496 als Hexadezimalzahl?' }), 'zahlensysteme');
  assert.equal(key({ type: 'card', calc: true, rechenweg: 'hosts', q: 'Wandle die Binärzahl 101 in eine Dezimalzahl um.' }), 'zahlensysteme');
  assert.equal(key({ type: 'card', calc: true, rechenweg: 'hosts', q: 'Wie viele Hosts hat ein /24-Netz?' }), 'hosts');
  assert.equal(key({ q: 'Wie ist eine MAC-Adresse aufgebaut?', a: '6 Bytes in Hexadezimal' }), undefined);
});

test('Arbeitsblatt fürs PDF: Name und Seite bei Rechenaufgaben, sonst nichts', () => {
  const liste = [
    { id: 'w', type: 'card', q: 'Was ist Strom?', a: 'x' },
    { id: 'x.momo.ab-ls02-006', type: 'card', calc: true, q: 'U2?', a: 'x' },
    { id: 'd', type: 'card', calc: true, rechenweg: 'dmx', q: 'Adresse?', a: 'x' },
  ];
  const [a, b, c] = blattDaten({ titel: 'T', liste, settings: {} }).aufgaben;
  assert.equal(a.formel, undefined);
  assert.equal(b.formel.seite, '110');
  assert.ok(c.formel.name);
  assert.equal(c.formel.seite, '');
});
