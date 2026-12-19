import test from 'node:test';
import assert from 'node:assert/strict';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { FAECHER } from '../src/data/faecher.js';
import { pruefeNachschlag } from '../src/inhalte.js';

// passendeEintraege steckt in einer .jsx-Datei; die Logik hier nachgebaut wäre doppelt, daher nur Daten und Prüfung.
test('Eingebaute Einträge: eindeutige ids, bekanntes Fach, Quelle', () => {
  const ids = new Set();
  const faecher = new Set(FAECHER.map((f) => f.id));
  for (const e of NACHSCHLAGEWERK) {
    assert.ok(!ids.has(e.id), e.id);
    ids.add(e.id);
    assert.ok(faecher.has(e.fach), e.id);
    assert.ok(e.quelle, e.id);
    if (e.tabelle) for (const z of e.tabelle.zeilen) assert.equal(z.length, e.tabelle.kopf.length, e.id);
  }
  assert.ok(ids.has('brandklassen'));
});

test('Lexikon vom Server wird geprüft', () => {
  const r = pruefeNachschlag({ eintraege: [{ id: 'x', titel: 'X', stichworte: ['a', 3], tabelle: { kopf: ['a'], zeilen: [['1']] } }, { id: 'brandklassen', titel: 'B', aus: true }] });
  assert.equal(r.eintraege.length, 2);
  assert.deepEqual(r.eintraege[0].stichworte, ['a']);
  assert.equal(r.eintraege[1].aus, true);
  assert.throws(() => pruefeNachschlag({ eintraege: [{ titel: 'ohne id' }] }));
  assert.throws(() => pruefeNachschlag({}));
});
