import test from 'node:test';
import assert from 'node:assert/strict';
import { textBloecke, mitBegriff, ersterAbsatz, themenEintraege, begriffAus, lexikonAusAufgaben, lexikonGesamt, aufgabenZu, istMoodle } from '../src/lexikon.js';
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

test('Einträge zu einer Aufgabe: verlinkt, Stichwort, sonst Thema', async () => {
  const { eintraegeFuerAufgabe, passendeEintraege } = await import('../src/lexikon.js');
  const E = [
    { id: 'ohm', titel: 'Ohmsches Gesetz', stichworte: ['Widerstand'], themen: ['Elektrische Grundgrößen'] },
    { id: 'rcd', titel: 'RCD', stichworte: ['Fehlerstrom'], themen: ['Fehlerstromschutz (RCD)'] },
    { id: 'dmx', titel: 'DMX', stichworte: [], themen: ['DMX und Steuerung'] },
  ];
  const ids = (it) => eintraegeFuerAufgabe(E, it).map((e) => e.id);
  // eigene Verweise gelten allein, Stichworte kommen nicht dazu
  assert.deepEqual(ids({ q: 'Wann löst ein RCD aus?', lexikon: ['dmx'] }), ['dmx']);
  assert.deepEqual(ids({ q: 'Wann löst ein RCD aus?', lexikon: ['gibt-es-nicht'] }), ['rcd']);
  // falsche Antworten zählen nicht, andere Themen nur mit Stichwort in der Frage
  assert.deepEqual(ids({ q: 'Was steuert das Licht?', a: 'DMX', options: ['DMX', 'RCD'], topic: 'DMX und Steuerung' }), ['dmx']);
  assert.deepEqual(ids({ q: 'Was steuert das Licht?', a: 'Kein RCD', topic: 'DMX und Steuerung' }), ['dmx']);
  // Allerweltswort eines anderen Themas zählt nicht
  assert.deepEqual(ids({ q: 'Welcher Widerstand sitzt am Ende?', topic: 'DMX und Steuerung' }), ['dmx']);
  // nichts passt: Einträge zum Thema
  assert.deepEqual(eintraegeFuerAufgabe(E, { q: 'Wie heißt das?', topic: 'DMX und Steuerung' }).map((e) => e.id), ['dmx']);
  // ganzes Wort, nicht Teilwort
  assert.equal(passendeEintraege(E, 'Widerstandsmessung').length, 0);
  assert.equal(passendeEintraege(E, 'der Widerstand').length, 1);
});

test('Lexikon-Verweise im Aufgaben-Format', async () => {
  const { parseImport } = await import('../src/importformat.js');
  const r = parseImport({ autor: 'T', agent: 'Mensch', aufgaben: [
    { lf: 'lf2', thema: 'Schutzmaßnahmen', typ: 'karte', frage: 'F?', antwort: 'A', erklaerung: 'E', quelle: 'Q', lexikon: ['rcd', 'Falsch Id'] },
    { lf: 'lf2', thema: 'Schutzmaßnahmen', typ: 'szenario', ausgangslage: 'L', lexikon: 'schutzklassen', teilaufgaben: [{ typ: 'karte', frage: 'F?', antwort: 'A', erklaerung: 'E', quelle: 'Q' }] },
  ] });
  assert.deepEqual(r.items[0].lexikon, ['rcd']);
  assert.ok(r.hinweise.some((h) => /lexikon/.test(h)));
  assert.deepEqual(r.items[1].lexikon, ['schutzklassen']);
});

test('Leiterwiderstand-Frage bekommt den passenden Eintrag', async () => {
  const { eintraegeFuerAufgabe } = await import('../src/lexikon.js');
  const { NACHSCHLAGEWERK } = await import('../src/data/nachschlagewerk.js');
  const l = eintraegeFuerAufgabe(NACHSCHLAGEWERK, {
    q: 'Wie hängen spezifischer Widerstand ρ und spezifischer Leitwert γ (κ) zusammen?',
    a: 'γ = 1 / ρ',
    topic: 'Leitungen und Steckverbinder',
  }).map((e) => e.id);
  assert.equal(l[0], 'leiterwiderstand');
  assert.ok(!l.includes('ip-schutzarten'));
});

test('Text in Blöcke: Überschrift, Absatz, Liste, Schritte', () => {
  assert.deepEqual(textBloecke('Vorweg.\n\n## Regeln\n- a\n- b\n\n- 1. x\n- 2. y\n\n#Kein Titel'), [
    { art: 'absatz', text: 'Vorweg.' },
    { art: 'titel', text: 'Regeln' },
    { art: 'liste', punkte: ['a', 'b'] },
    { art: 'schritte', punkte: ['x', 'y'] },
    { art: 'absatz', text: '#Kein Titel' },
  ]);
  assert.deepEqual(textBloecke(''), []);
  assert.equal(ersterAbsatz('## Titel\n\nText.'), 'Text.');
});

test('Begriff vorn im Punkt, aber keine Formel, Uhrzeit oder ganzer Satz', () => {
  assert.deepEqual(mitBegriff('Limiter: Ratio sehr hoch'), ['Limiter:', ' Ratio sehr hoch']);
  for (const p of ['U = R · I: Spannung', 'Beginn 10:30 Uhr', 'Hart. Weich: beides', 'nur Text']) assert.equal(mitBegriff(p)[0], '', p);
});

test('Merkzettel: höchstens sechs Fragen, keine Rechnungen oder Platzhalter, nichts mit Ausgangslage', () => {
  const it = (id, x = {}) => ({ id, lf: 'lf2', topic: 'T', type: 'card', q: `Was ist Nummer ${id}?`, a: 'Etwas.', ...x });
  const [e] = themenEintraege([it('r', { calc: true }), it('p', { a: '{{F}} kN' }), it('k', { kontext: 'Lage' }), it('b', { q: 'Berechne den Strom.' }), ...'12345678'.split('').map((n) => it(n))]);
  assert.deepEqual(e.fragen.map(([f]) => f), [1, 2, 3, 4, 5, 6].map((n) => `Was ist Nummer ${n}?`));
});

test('Eingebaute Einträge: nach jeder Zwischenüberschrift kommt Text, keine langen Listen am Stück', async () => {
  const { NACHSCHLAGEWERK } = await import('../src/data/nachschlagewerk.js');
  for (const e of NACHSCHLAGEWERK) {
    const b = textBloecke(e.text);
    b.forEach((x, i) => {
      if (x.art === 'titel') assert.ok(b[i + 1] && b[i + 1].art !== 'titel', `${e.id}: ${x.text}`);
      if (x.punkte) assert.ok(x.punkte.length <= 8, `${e.id}: ${x.punkte.length} Punkte`);
    });
  }
});
