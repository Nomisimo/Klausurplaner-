import test from 'node:test';
import assert from 'node:assert/strict';
import { pfadAbschnitte, naechsterKnoten, knotenRunde, knotenGeschafft } from '../src/pfad.js';

const items = [];
for (let i = 0; i < 6; i++) items.push({ id: 'a' + i, lf: 'lf1', topic: 'Elektrische Grundgrößen', type: 'card', q: 'q', a: 'a', ...(i < 3 ? { calc: true } : {}) });
for (let i = 0; i < 4; i++) items.push({ id: 'b' + i, lf: 'lf1', topic: 'Eigenes Thema', type: 'mc', q: 'q', a: 'a', options: ['a', 'b'] });
const data = { state: {}, settings: {}, days: {} };

test('Abschnitt je Lernfeld mit Grundlagen, Praxis, Truhe, Boss', () => {
  const a = pfadAbschnitte(items, data);
  assert.equal(a.length, 1);
  assert.deepEqual(a[0].knoten.map((k) => k.art), ['grundlagen', 'grundlagen', 'praxis', 'truhe', 'boss']);
  assert.equal(a[0].knoten[1].titel, 'Eigenes Thema');
  assert.equal(a[0].knoten[0].zustand, 'offen');
  assert.equal(a[0].knoten[3].zustand, 'zu');
  assert.equal(naechsterKnoten(a).id, 'g:lf1:Elektrische Grundgrößen');
});

test('Fortschritt öffnet die Truhe', () => {
  const progress = { 'g:lf1:Elektrische Grundgrößen': 1, 'g:lf1:Eigenes Thema': 1, 'p:lf1': 1 };
  const a = pfadAbschnitte(items, data, { progress });
  assert.equal(a[0].knoten[3].zustand, 'offen');
  assert.equal(a[0].knoten[4].zustand, 'gesperrt');
});

test('Runden und Grenzen', () => {
  const a = pfadAbschnitte(items, data);
  assert.equal(knotenRunde(a[0].knoten[4], data).length, 10);
  assert.ok(knotenGeschafft('boss', 7, 10));
  assert.ok(!knotenGeschafft('boss', 6, 10));
  assert.ok(knotenGeschafft('grundlagen', 6, 10));
});

test('Knoten-Ring: geschafft ist immer voll, vorher nie ganz voll', async () => {
  const { knotenFortschritt } = await import('../src/pfad.js');
  assert.equal(knotenFortschritt({ art: 'grundlagen', fertig: true, stand: { total: 10, seen: 2, ready: 0.1 } }), 1);
  assert.equal(knotenFortschritt({ art: 'boss', fertig: true, stand: { total: 10, seen: 0, ready: 0 } }), 1);
  assert.ok(knotenFortschritt({ art: 'grundlagen', fertig: false, stand: { total: 10, seen: 10, ready: 0.9 } }) < 1);
  assert.equal(knotenFortschritt({ art: 'grundlagen', fertig: false, stand: { total: 10, seen: 4, ready: 0.3 } }), 0.5);
  assert.equal(knotenFortschritt({ art: 'truhe', fertig: false, stand: {} }, [{ fertig: true }, { fertig: false }]), 0.5);
});

test('Knoten-Runde: neue Aufgaben von leicht nach schwer, schwere neue rücken nach hinten', () => {
  const its = [];
  for (let i = 0; i < 8; i++) its.push({ id: 's' + i, lf: 'lf1', topic: 'T', type: 'open', q: 'q', a: 'a', niveau: 4 });
  for (let i = 0; i < 6; i++) its.push({ id: 'l' + i, lf: 'lf1', topic: 'T', type: 'mc', q: 'q', a: 'a', options: ['a', 'b'], niveau: 1 });
  const k = { art: 'grundlagen', items: its };
  for (let r = 0; r < 20; r++) {
    const runde = knotenRunde(k, data);
    assert.equal(runde.length, 10);
    // alle sechs leichten sind dabei und stehen vor den schweren
    assert.equal(runde.filter((it) => it.niveau === 1).length, 6);
    assert.deepEqual(runde.map((it) => it.niveau), [1, 1, 1, 1, 1, 1, 4, 4, 4, 4]);
  }
});
