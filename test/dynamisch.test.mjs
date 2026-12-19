import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kompiliere, ziehe, instanz, standardWerte, setzeEin, leseDynamik } from '../src/dynamisch.js';
import { parseImport } from '../src/importformat.js';
import { pruefe, ergebnisAus } from '../src/ergebnis.js';

test('Formeln rechnen ohne eval', () => {
  const f = (t, e = {}) => kompiliere(t)(e);
  assert.equal(f('2 + 3 * 4'), 14);
  assert.equal(f('(2 + 3) * 4'), 20);
  assert.equal(f('2 ^ 3 ^ 2'), 512);
  assert.equal(f('-2 ^ 2'), -4);
  assert.equal(f('sqrt(3) * U * I', { U: 400, I: 10 }).toFixed(1), '6928.2');
  assert.equal(f('round(F / 3, 1)', { F: 100 }), 33.3);
  assert.equal(f('cos(60)').toFixed(3), '0.500');
  assert.equal(f('a < l && F <= 500', { a: 2, l: 4, F: 500 }), 1);
  assert.throws(() => kompiliere('F * a', new Set(['F'])), /a.*nicht definiert/);
  assert.throws(() => kompiliere('alert(1)'), /Funktion/);
  assert.throws(() => kompiliere('F; 1'), /unerwartet/);
  assert.throws(() => kompiliere('constructor.constructor'), /unerwartet|nicht definiert|falscher/);
});

const vorlage = {
  id: 'x', type: 'card', calc: true,
  variablen: { F: { min: 100, max: 800, schritt: 50 }, a: { werte: [1.5, 2, 2.5] } },
  berechnet: { M: { formel: 'F * a', runden: 1 }, px: { formel: '20 + F / 10', runden: 0 } },
  bedingung: 'M <= 1500',
  q: 'Last {{F}} N im Abstand {{a}} m. Moment?',
  a: 'M = {{F}} N · {{a}} m = {{M}} Nm',
  ergebnis: { wert: '{{M}}', einheit: 'Nm' },
  bild: '<svg><line y2="{{px:zahl}}"/><text>{{F}} N</text><style>@keyframes k{to{opacity:0}}</style></svg>',
};

test('Werte ziehen, Bedingung, Platzhalter überall gleich', () => {
  for (let i = 0; i < 50; i++) {
    const w = ziehe(vorlage);
    assert.ok(w.M <= 1500 && w.F >= 100 && w.F <= 800 && w.F % 50 === 0);
    const it = instanz(vorlage, w);
    assert.ok(it.q.includes(`${String(w.a).replace('.', ',')} m`));
    assert.ok(it.bild.includes(`<text>${w.F} N</text>`));
    assert.ok(it.bild.includes(`y2="${20 + w.F / 10}"`));
    assert.ok(it.bild.includes('@keyframes k{to{opacity:0}}'), 'CSS bleibt unberührt');
    assert.equal(it.ergebnis.wert, w.M);
    assert.ok(pruefe(String(w.M).replace('.', ',') + ' Nm', ergebnisAus(it)).ok);
  }
  assert.deepEqual(standardWerte(vorlage), { F: 100, a: 1.5, M: 150, px: 30 });
  assert.equal(setzeEin('{{M}} und {{x}}', vorlage, { M: 12500.25 }), '12.500,3 und {{x}}');
});

test('Import: dynamische Aufgaben prüfen', () => {
  const datei = (a) => ({ autor: 'Momo', agent: 'Claude', aufgaben: [{ id: 'd1', typ: 'rechnung', lf: 'lf7', thema: 'Kräfte und Hebel', erklaerung: 'e', quelle: 'q', ...a }] });
  const ok = parseImport(datei({ frage: 'F = {{F}} N, a = {{a}} m', antwort: '{{M}} Nm', variablen: vorlage.variablen, berechnet: vorlage.berechnet, ergebnis: { wert: '{{M}}', einheit: 'Nm' }, grafik: { svg: '<svg xmlns="http://www.w3.org/2000/svg"><text>{{F}} N</text></svg>' } }));
  assert.deepEqual(ok.fehler, []);
  assert.equal(ok.items[0].ergebnis.wert, '{{M}}');
  assert.ok(ok.items[0].variablen.F);
  assert.match(parseImport(datei({ frage: '{{G}} N', antwort: 'x', variablen: vorlage.variablen })).fehler[0], /Platzhalter ohne Wert: \{\{G\}\}/);
  assert.match(parseImport(datei({ frage: '{{F}} N', antwort: 'x' })).fehler[0], /nur mit "variablen"/);
  assert.match(parseImport(datei({ frage: 'x', antwort: 'x', variablen: { F: { werte: [1] } } })).fehler[0], /2 bis 20/);
  assert.match(parseImport(datei({ frage: 'x', antwort: 'x', variablen: { F: { werte: [1, 2] } }, bedingung: 'F > 5' })).fehler[0], /bedingung/);
  assert.throws(() => leseDynamik({ variablen: { F: { werte: [1, 2] } }, berechnet: { M: { formel: 'F * q' } } }, () => {}), /q/);
});
