import test from 'node:test';
import assert from 'node:assert/strict';
import { begriffAus, lexikonAusAufgaben, lexikonGesamt, aufgabenZu, istMoodle } from '../src/lexikon.js';
import { quellenVon } from '../src/importformat.js';

test('Begriffe aus Fragen', () => {
  assert.equal(begriffAus('Was ist ein Gleichzeitigkeitsfaktor, und wann plant man damit?'), 'Gleichzeitigkeitsfaktor');
  assert.equal(begriffAus('Was versteht man unter Schleifenimpedanz?'), 'Schleifenimpedanz');
  assert.equal(begriffAus('Wofür steht die Abkürzung MVStättV?'), 'MVStättV');
  assert.equal(begriffAus('Was bedeutet die Angabe „C16“ auf einem Leitungsschutzschalter?'), 'C16 auf einem Leitungsschutzschalter');
  assert.equal(begriffAus('Berechne den Strom.'), null);
  assert.equal(begriffAus('Was ist hier falsch?'), null);
});

test('Lexikon aus Aufgaben: Begriffe, Themen-Merkzettel, Moodle als Herkunft', () => {
  const items = [
    { id: '1', lf: 'lf2', topic: 'Schutzmaßnahmen', type: 'card', q: 'Was versteht man unter Schleifenimpedanz?', a: 'Widerstand der Fehlerschleife.', quelle: 'Moodle: LS02' },
    { id: '2', lf: 'lf2', topic: 'Schutzmaßnahmen', type: 'card', q: 'Was ist Basisschutz?', a: 'Schutz gegen direktes Berühren.' },
    { id: '3', lf: 'lf2', topic: 'Schutzmaßnahmen', type: 'mc', q: 'Welche Farbe hat der Schutzleiter?', a: 'Grün-gelb', options: [] },
  ];
  const l = lexikonAusAufgaben(items);
  const s = l.find((e) => e.titel === 'Schleifenimpedanz');
  assert.equal(s.herkunft, 'moodle');
  assert.equal(s.fach, 'elektro');
  const t = l.find((e) => e.art === 'thema');
  assert.equal(t.titel, 'Schutzmaßnahmen');
  assert.equal(t.herkunft, 'moodle');
  assert.ok(t.text.includes('Grün-gelb'));
  const g = lexikonGesamt([{ id: 'x', titel: 'Basisschutz', text: 'eingebaut' }], items);
  assert.equal(g.filter((e) => e.titel === 'Basisschutz').length, 1);
  assert.deepEqual(aufgabenZu({ titel: 'Schutzleiter' }, items).map((i) => i.id), ['3']);
  assert.ok(istMoodle({ quelle: 'https://lms.lernen.hamburg/course/view.php?id=1' }));
});

test('Moodle zählt als eigene Quelle', () => {
  assert.deepEqual(quellenVon({ quelle: 'Moodle: LS03 Beleuchtungstechnik' }), ['Moodle']);
  assert.deepEqual(quellenVon({ quelle: 'https://lms.lernen.hamburg/mod/page.php?id=5; DIN VDE 0100' }), ['Moodle', 'DIN VDE 0100']);
  // Kurs, Lernsituation und Arbeitsblatt werden nicht zu eigenen Quellen
  assert.deepEqual(quellenVon({ quelle: 'Moodle VT4a LS03, Medientechnik: übungen_digitalisierung – https://lms.lernen.hamburg/pluginfile.php/1/x.pdf' }), ['Moodle']);
  assert.deepEqual(quellenVon({ quelle: 'DGUV Vorschrift 17, BGV C1' }), ['DGUV Vorschrift 17', 'BGV C1']);
});
