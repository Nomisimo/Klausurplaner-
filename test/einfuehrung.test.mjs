import test from 'node:test';
import assert from 'node:assert/strict';
import { eintragZu, einfuehrungVor, alsEingefuehrt, kurzfassung } from '../src/einfuehrung.js';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';

const lex = [
  { id: 'tafel', titel: 'Schaltzeichen', themen: ['Optik'], zeichen: ['a'], text: 'Zeichen.' },
  { id: 'licht', titel: 'Licht', themen: ['Optik'], text: 'Allgemein.' },
  { id: 'spiegel', titel: 'Spiegel', themen: ['Optik'], text: 'Drei Arten.' },
  { id: 'ton', titel: 'Ton', themen: ['Akustik'], text: 'Schall.' },
];
const a1 = { id: 'a1', topic: 'Optik', q: 'Was macht ein Spiegel?', lexikon: ['weg', 'spiegel', 'licht'] };
const a2 = { id: 'a2', topic: 'Optik', q: 'Wo sitzt der Spiegel?', lexikon: ['spiegel'] };
const b1 = { id: 'b1', topic: 'Akustik', q: 'Wie schnell ist Schall?' };
const items = [a1, a2, b1];
const daten = (settings = {}, state = {}) => ({ settings: { einfuehrungen: true, ...settings }, state });

test('Eintrag zur Aufgabe: erster vorhandener Verweis, sonst passend zum Thema', () => {
  assert.equal(eintragZu(lex, a1).id, 'spiegel');
  assert.equal(eintragZu(lex, { ...a2, lexikon: undefined }).id, 'spiegel');
  assert.equal(eintragZu(lex, { id: 'x', topic: 'Optik', q: 'Nichts davon' }).id, 'licht');
  assert.equal(eintragZu(lex, { id: 'x', topic: 'Eigenes', q: 'Ton' }), null);
  assert.equal(eintragZu(lex, { ...a1, src: 'gen' }), null);
});

test('Einführung nur eingeschaltet, nur vor neuen Aufgaben und je Inhalt einmal', () => {
  assert.equal(einfuehrungVor(a1, lex, items, { settings: {}, state: {} }), null);
  assert.equal(einfuehrungVor(a1, lex, items, daten()).id, 'spiegel');
  assert.equal(einfuehrungVor(a1, lex, items, daten({}, { a1: { fsrs: {}, lastRating: 1 } })), null);
  const s = alsEingefuehrt({ eingefuehrt: { ton: '2026-12-01' } }, 'spiegel', '2026-12-27');
  assert.deepEqual(s, { eingefuehrt: { ton: '2026-12-01', spiegel: '2026-12-27' } });
  assert.equal(einfuehrungVor(a2, lex, items, daten(s)), null);
});

test('Schon gewusste Inhalte brauchen keine Einführung, falsch beantwortete schon', () => {
  assert.equal(einfuehrungVor(a2, lex, items, daten({}, { a1: { fsrs: {}, lastRating: 3 } })), null);
  assert.equal(einfuehrungVor(a2, lex, items, daten({}, { a1: { fsrs: {}, lastRating: 1 } })).id, 'spiegel');
  assert.equal(einfuehrungVor(b1, lex, items, daten({}, { a1: { fsrs: {}, lastRating: 3 } })).id, 'ton');
});

test('Kurzfassung kürzt lange Listen und Tafeln und verweist dann aufs Lexikon', () => {
  const k = kurzfassung({ text: 'Erster.\n\n- 1\n- 2\n- 3\n- 4\n- 5', tabelle: { kopf: ['x'], zeilen: [] } });
  assert.equal(k.text, 'Erster.\n\n- 1\n- 2\n- 3\n- 4');
  assert.ok(k.tabelle && k.mehr);
  assert.equal(kurzfassung({ text: 'Erster.\n\n- 1' }).mehr, false);
  assert.equal(kurzfassung({ text: 'Erster.\n\nZweiter.' }).mehr, true);
  assert.equal(kurzfassung({ text: 'A', grafik: '<svg/>', tabelle: { kopf: [], zeilen: [] } }).tabelle, null);
});

test('Jeder eingebaute Eintrag hat eine brauchbare Kurzfassung', () => {
  for (const e of NACHSCHLAGEWERK) {
    const k = kurzfassung(e);
    assert.ok(k.text.length >= 20 && k.text.length <= 600, `${e.id}: ${k.text.length}`);
  }
});
