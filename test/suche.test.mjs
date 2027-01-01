import test from 'node:test';
import assert from 'node:assert/strict';
import { suche, treffer } from '../src/suche.js';

test('Anfang zählt mehr als Mitte, Umlaute und Groß- und Kleinschreibung sind egal', () => {
  assert.ok(treffer('Drehstrom', 'dreh') > treffer('Schutz bei Drehstrom', 'dreh'));
  assert.ok(treffer('Schutz bei Drehstrom', 'dreh') > treffer('Gleichstrom', 'strom'));
  assert.ok(treffer('Prüfung', 'PRUF') > 0);
  assert.equal(treffer('Prüfung', 'xyz'), 0);
  assert.equal(treffer('Prüfung', '  '), 0);
});

test('Gruppen ohne Treffer fallen weg, Stichworte finden mit, max begrenzt', () => {
  const g = [
    { name: 'A', eintraege: [{ titel: 'Fehlerstromschutz', extra: ['RCD', 'FI'] }, { titel: 'RCD prüfen' }], max: 5 },
    { name: 'B', eintraege: [{ titel: 'Ton' }] },
    { name: 'C', eintraege: Array.from({ length: 9 }, (_, i) => ({ titel: 'RCD ' + i })), max: 3 },
  ];
  const r = suche(g, 'rcd');
  assert.deepEqual(r.map((x) => x.name), ['A', 'C']);
  assert.deepEqual(r[0].eintraege.map((e) => e.titel), ['RCD prüfen', 'Fehlerstromschutz']);
  assert.equal(r[1].eintraege.length, 3);
});
