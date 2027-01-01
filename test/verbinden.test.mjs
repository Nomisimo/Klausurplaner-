import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { parseImport } from '../src/importformat.js';
import { buchstaben, verbinde, werteAus } from '../src/verbinden.js';
import { aufgabeAus, formAus } from '../src/editor-form.js';
import { bewerte, blattDaten, stufeVon } from '../src/arbeitsblatt.js';
import { erzeugePdf, lesePdf } from '../src/pdfblatt.js';

const datei = (a) => ({ format: 'pruefungsplaner-aufgaben', version: 1, autor: 'Momo', agent: 'Claude', aufgaben: [{ id: 'v1', typ: 'verbinden', lf: 'lf1', thema: 'Leitungen und Steckverbinder', frage: 'Verbinden', ...a }] });
const PAARE = [{ links: 'V', rechts: 'PVC' }, { links: 'R', rechts: 'Gummi' }, { links: 'N', rechts: 'Chloropren' }];
const aufgabe = (a = {}) => parseImport(datei({ paare: PAARE, falsch: ['Silikon'], ...a })).items[0];

test('verbinden: Import liest Paare, Ablenker und Lösungstext', () => {
  const it = aufgabe();
  assert.equal(it.type, 'verbinden');
  assert.deepEqual(it.paare[0], { l: 'V', r: 'PVC' });
  assert.deepEqual(it.options, ['PVC', 'Gummi', 'Chloropren', 'Silikon']);
  assert.equal(it.a, 'V → PVC · R → Gummi · N → Chloropren');
  const fehler = (paare) => parseImport(datei({ paare })).fehler[0];
  assert.match(fehler([PAARE[0]]), /2 bis 8/);
  assert.match(fehler([PAARE[0], { links: 'V', rechts: 'Gummi' }]), /doppelt/);
  assert.match(fehler([PAARE[0], { links: 'R', rechts: 'PVC' }]), /verschiedene/);
  assert.match(fehler([PAARE[0], { links: 'R' }]), /Pflicht/);
});

test('verbinden: Striche setzen, umhängen, lösen und auswerten', () => {
  let zu = verbinde({}, 0, 'PVC');
  assert.deepEqual(verbinde(zu, 0, 'PVC'), {}, 'noch einmal löst');
  assert.deepEqual(verbinde(zu, 1, 'PVC'), { 1: 'PVC' }, 'ein Gegenstück, ein Strich');
  assert.deepEqual(verbinde(zu, 1, 'PVC', true), { 0: 'PVC', 1: 'PVC' }, 'Gruppen dürfen mehrere haben');
  zu = verbinde(verbinde(zu, 1, 'Chloropren'), 2, 'Gummi');
  assert.deepEqual(werteAus(aufgabe().paare, zu), { richtig: 1, gesamt: 3 });
});

test('verbinden: Editor hin und zurück, unvollständige Paare melden', () => {
  const it = aufgabe();
  const r = aufgabeAus(formAus(it), it);
  assert.deepEqual(r.fehler, []);
  const neu = r.aufgabe || r.out;
  assert.deepEqual([neu.paare, neu.options, neu.a], [it.paare, it.options, it.a]);
  assert.ok(aufgabeAus({ ...formAus(it), paare: [{ l: 'V', r: '' }, { l: 'R', r: 'Gummi' }] }, it).fehler.length);
});

test('verbinden: Arbeitsblatt und PDF mit Buchstaben', async () => {
  const it = aufgabe();
  assert.equal(stufeVon(it), 1);
  assert.equal(bewerte(it, ['PVC', 'Gummi', 'Chloropren']).ergebnis, 'richtig');
  assert.equal(bewerte(it, ['PVC', 'Chloropren', 'Gummi']).ergebnis, 'falsch');
  assert.equal(bewerte(it, ['PVC', 'Gummi', '']).ergebnis, 'teilweise');
  assert.equal(bewerte(it, ['', '', '']).ergebnis, 'leer');
  const doc = await PDFDocument.load(await erzeugePdf(blattDaten({ titel: 'V', liste: [it] })));
  const b = (r) => buchstaben(it).find((x) => x.text === r).buchstabe;
  doc.getForm().getTextField('v0_0').setText(b('PVC').toLowerCase());
  doc.getForm().getTextField('v0_1').setText(' ' + b('Gummi'));
  const { antworten } = await lesePdf(await doc.save());
  assert.deepEqual(antworten[0], ['PVC', 'Gummi', '']);
});
