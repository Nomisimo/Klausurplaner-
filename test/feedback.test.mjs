import test from 'node:test';
import assert from 'node:assert/strict';
import { passtSterne, feedbackExport } from '../src/feedback.js';

const T = [
  { id: 'a', q: 'A?', a: 'a', sterne: 4.5, bewertungen: 2 },
  { id: 'b', q: 'B?', a: 'b', sterne: 1.5, bewertungen: 4 },
  { id: 'c', q: 'C?', a: 'c' },
  { id: 'd', q: 'D?', a: 'd', sterne: 3, bewertungen: 1 },
];

test('Sterne-Filter im Katalog', () => {
  const ids = (w, m) => T.filter((t) => passtSterne(t, w, m)).map((t) => t.id);
  assert.deepEqual(ids(''), ['a', 'b', 'c', 'd']);
  assert.deepEqual(ids('bewertet'), ['a', 'b', 'd']);
  assert.deepEqual(ids('schlecht'), ['b']);
  assert.deepEqual(ids('mittel'), ['d']);
  assert.deepEqual(ids('gut'), ['a']);
  assert.deepEqual(ids('unbewertet'), ['c']);
  assert.deepEqual(ids('gemeldet', new Map([['c', 1]])), ['c']);
});

test('Feedback-Export: schlechteste zuerst, mit Meldungen und Hinweis', () => {
  const x = feedbackExport(T, [{ aufgabe: 'b', text: 'Antwort falsch', von: 'Lea', zeit: '2026-12-20T10:00:00Z', vorschlag: { a: 'B neu' } }], { filter: 'schlecht' });
  assert.equal(x.format, 'pruefungsplaner-feedback');
  assert.equal(x.anzahl, 4);
  assert.deepEqual(x.aufgaben.map((t) => t.id), ['b', 'd', 'a', 'c']);
  assert.equal(x.aufgaben[0].meldungen[0].vorschlag.a, 'B neu');
  assert.equal(x.aufgaben[3].sterne, null);
  assert.equal(x.zusammenfassung.schlecht, 1);
  assert.equal(x.zusammenfassung.mitMeldung, 1);
  assert.match(x.hinweis, /id/);
});
