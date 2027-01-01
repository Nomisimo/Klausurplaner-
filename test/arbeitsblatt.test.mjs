import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { stufeVon, sucheBlatt, unterthemen, baueBlatt, bewerte, blattDaten, nachStufen, schnellAbgleich } from '../src/arbeitsblatt.js';
import { erzeugePdf, lesePdf, pdfText } from '../src/pdfblatt.js';

const items = [
  { id: 'h1', lf: 'lf4', topic: 'Mechanik', type: 'card', q: 'Wie lautet das Hebelgesetz?', a: 'Kraft mal Kraftarm = Last mal Lastarm.' },
  { id: 'h2', lf: 'lf4', topic: 'Mechanik', type: 'card', calc: true, q: 'Ein Hebel: Last 200 N, Lastarm 0,5 m, Kraftarm 2 m. Welche Kraft?', a: 'F = 200 N · 0,5 m / 2 m = 50 N', ergebnis: { wert: 50, einheit: 'N' } },
  { id: 'f1', lf: 'lf4', topic: 'Mechanik', type: 'mc', q: 'Welcher Flaschenzug halbiert die Kraft?', a: 'Lose Rolle', options: ['Lose Rolle', 'Feste Rolle', 'Kein Flaschenzug'] },
  { id: 'f2', lf: 'lf4', topic: 'Mechanik', type: 'open', q: 'Begründe, warum ein Flaschenzug mit vier tragenden Seilen Kraft spart.', a: 'Die Last verteilt sich auf vier tragende Seile, jedes trägt ein Viertel. Dafür muss das Seil viermal so weit gezogen werden.' },
  { id: 'b1', lf: 'lf4', topic: 'Mechanik', type: 'beschriften', q: 'Beschrifte die Rolle.', a: '1: Achse · 2: Seil', bild: '<svg/>', felder: [{ x: 10, y: 10, a: 'Achse' }, { x: 50, y: 50, a: 'Seil' }], options: ['Achse', 'Seil', 'Haken'] },
];
const data = { state: {}, settings: {}, days: {} };

test('Stufen: Wissen, Verstehen, Anwenden, Transfer', () => {
  assert.deepEqual(items.map(stufeVon), [0, 2, 0, 3, 1]);
  const blatt = baueBlatt(items, data, 5, () => 0.5);
  assert.deepEqual(blatt.map(stufeVon), [0, 0, 1, 2, 3]);
  assert.equal(nachStufen(blatt).length, 4);
});

test('Suche nach Stichwort, auch Wortteile und Umlaute', () => {
  assert.deepEqual(sucheBlatt(items, 'hebel').map((i) => i.id), ['h1', 'h2']);
  assert.deepEqual(sucheBlatt(items, 'Flaschenzug').map((i) => i.id), ['f1', 'f2']);
  assert.deepEqual(sucheBlatt(items, 'begründe').map((i) => i.id), ['f2']);
  assert.equal(sucheBlatt(items, '').length, 5);
  const chips = unterthemen(items);
  assert.ok(chips.some((c) => /Flaschenzug/.test(c)), chips.join());
});

test('Auswertung je Aufgabentyp', () => {
  assert.equal(bewerte(items[2], 'Lose Rolle').ergebnis, 'richtig');
  assert.equal(bewerte(items[2], 'Feste Rolle').ergebnis, 'falsch');
  assert.equal(bewerte(items[1], '50 N').ergebnis, 'richtig');
  assert.equal(bewerte(items[1], '0,05 kN').ergebnis, 'richtig');
  assert.equal(bewerte(items[1], '40').ergebnis, 'falsch');
  assert.equal(bewerte(items[4], ['Achse', 'Seil']).ergebnis, 'richtig');
  assert.equal(bewerte(items[4], ['Achse', 'Haken']).ergebnis, 'teilweise');
  assert.equal(bewerte(items[3], '').ergebnis, 'leer');
  const s = bewerte(items[3], 'Die Last verteilt sich auf vier tragende Seile, das Seil muss weiter gezogen werden.');
  assert.equal(s.ergebnis, 'selbst');
  assert.ok(s.abgleich.punkte >= 5, JSON.stringify(s.abgleich));
  assert.ok(schnellAbgleich('keine Ahnung', items[3].a).punkte <= 2);
});

test('PDF: erzeugen, ausfüllen, wieder einlesen', async () => {
  const liste = baueBlatt(items, data, 5, () => 0.5);
  const blatt = blattDaten({ titel: 'Mechanik – Hebel ≈ Ω', liste });
  const bytes = await erzeugePdf(blatt, { loesungen: true });
  const doc = await PDFDocument.load(bytes);
  const form = doc.getForm();
  const i = (id) => blatt.aufgaben.findIndex((a) => a.id === id);
  form.getCheckBox(`a${i('f1')}_${blatt.aufgaben[i('f1')].options.indexOf('Lose Rolle')}`).check();
  form.getTextField(`e${i('h2')}`).setText('50 N');
  form.getTextField(`b${i('b1')}_0`).setText('Achse');
  form.getTextField(`b${i('b1')}_1`).setText('seil');
  form.getTextField(`t${i('f2')}`).setText('Vier Seile tragen.');
  const r = await lesePdf(await doc.save());
  assert.equal(r.blatt.titel, 'Mechanik – Hebel ≈ Ω');
  const erg = r.blatt.aufgaben.map((a, k) => bewerte(a, r.antworten[k]).ergebnis);
  assert.equal(erg[i('f1')], 'richtig');
  assert.equal(erg[i('h2')], 'richtig');
  assert.equal(erg[i('b1')], 'richtig');
  assert.equal(erg[i('f2')], 'selbst');
  assert.equal(erg[i('h1')], 'leer');
});

test('PDF mit gesetzten Formeln: Formeln als Bild, Felder und Einlesen bleiben gleich', async () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const tex = [];
  const woerter = [];
  let id = 0;
  const kasten = () => [{ id: ++id, png, breite: 3, x: 0, hoch: 1.2, tief: 0.5, bildBreite: 3 }];
  const setzer = { formel: async (t) => (tex.push(t), kasten()), wort: async (t) => (woerter.push(t), kasten()) };
  const liste = [
    { id: 'a', type: 'mc', q: 'Wie groß ist R_ges bei 10 Ω?', a: 'R = U / I', options: ['R = U / I', '5 Ω'], topic: 'x', lf: 'lf1' },
    { id: 'b', type: 'calc', calc: true, q: 'Rechne I = P / U aus.', a: 'I = P / U = 460 / 230 = 2 A', ergebnis: { wert: 2, einheit: 'Ω' }, topic: 'x', lf: 'lf1' },
  ];
  const doc = await PDFDocument.load(await erzeugePdf(blattDaten({ titel: 'F', liste }), { loesungen: true, setzer }));
  assert.ok(tex.some((t) => t.includes('\\dfrac{P}{U}')));
  assert.ok(woerter.some((t) => t.includes('Ω')));
  doc.getForm().getCheckBox('a0_0').check();
  doc.getForm().getTextField('e1').setText('2');
  const r = await lesePdf(await doc.save());
  assert.deepEqual([r.antworten[0], r.antworten[1]], ['R = U / I', '2']);
  assert.equal(r.blatt.aufgaben[1].q, 'Rechne I = P / U aus.');
});

test('PDF-Text ersetzt Zeichen außerhalb der Standardschrift', () => {
  assert.equal(pdfText('U ≈ 230 V, R = 10 Ω, I₁ → I²'), 'U ~ 230 V, R = 10 Ohm, I1 -> I²');
});

test('Fremdes PDF wird abgelehnt', async () => {
  const d = await PDFDocument.create();
  d.addPage();
  await assert.rejects(lesePdf(await d.save()), /nicht aus dem Prüfungsplaner/);
});
