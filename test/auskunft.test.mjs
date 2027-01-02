// Auskunft über die eigenen Daten: lesbare Abschnitte aus der Antwort des Servers
import test from 'node:test';
import assert from 'node:assert/strict';
import { abschnitte } from '../src/auskunft.js';

const finde = (l, id) => l.find((a) => a.id === id);

test('Auskunft: Konto, Lernen, Freunde und Spiele stehen lesbar da', () => {
  const l = abschnitte({
    konto: { id: 'k1', name: 'Zoë', rolle: 'lernen', erstellt: '2027-01-02T10:00:00Z', anmeldung: ['Name und Passwort'] },
    anmeldungen: [{ name: 'Android', app: '0.28.0', zuletzt: '2027-01-02T10:00:00Z' }],
    lernstand: { einstellungen: { examDay: '2027-05-11', gamification: { xp: 120, streak: 1 } }, state: { a: {}, b: {} }, days: { '2027-01-01': { n: 5 }, '2027-01-02': { n: 7 } }, cards: {}, lessons: {}, materials: {} },
    sterne: { a: 4 },
    meldungen: [{ zeit: '2027-01-02T10:00:00Z', text: 'Tippfehler', status: 'offen' }],
    aenderungen: [],
    freunde: { freunde: [{ name: 'Tim', seit: '2027-01-01T10:00:00Z' }], anfragen: [], einstellungen: { suchbar: true, global: false }, bilanz: { spiele: 3, siege: 1 }, spiele: [{ art: 'waben', mit: ['Tim'], erstellt: '2027-01-02T10:00:00Z' }], challenges: [], gespielteFragen: { x: '2027-01-02T10:00:00Z' } },
    moodle: null,
    mitteilungen: [],
  });
  assert.deepEqual(finde(l, 'konto').zeilen[0], ['Name', 'Zoë']);
  const lernen = Object.fromEntries(finde(l, 'lernen').zeilen);
  assert.equal(lernen['Geübte Aufgaben'], '2');
  assert.equal(lernen.Antworten, '12');
  assert.equal(lernen['Prüfungstag'], '11.05.2027');
  assert.equal(lernen.Serie, '1 Tag');
  assert.match(finde(l, 'meldungen').zeilen[0][1], /Tippfehler · offen/);
  assert.equal(Object.fromEntries(finde(l, 'freunde').zeilen)['In der Bestenliste für alle'], 'nein');
  assert.deepEqual(finde(l, 'spiele').zeilen.find(([n]) => n === 'Wortwabe'), ['Wortwabe', 'mit Tim, 02.01.2027']);
  assert.equal(finde(l, 'moodle'), undefined, 'leere Abschnitte fehlen');
});

test('Auskunft: leere oder unbekannte Antworten bringen nichts zum Absturz', () => {
  assert.ok(Array.isArray(abschnitte({})));
  assert.ok(Array.isArray(abschnitte(null)));
  assert.ok(Array.isArray(abschnitte({ konto: null, freunde: [], lernstand: 'x', anmeldungen: {} })));
});
