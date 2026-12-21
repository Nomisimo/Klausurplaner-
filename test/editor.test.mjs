import test from 'node:test';
import assert from 'node:assert/strict';
import { leseQuellen, schreibeQuellen } from '../src/quellen.js';
import { formAus, aufgabeAus, aenderungen } from '../src/editor-form.js';
import { wortVergleich, standDavor, istInhaltlich } from '../src/unterschied.js';
import { moodleBlaetter, sucheBlaetter, zerlegeTitel } from '../src/moodle.js';
import { parseImport } from '../src/importformat.js';
import { BASIS_ITEMS } from '../src/data/basis.js';

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><rect width="100" height="50"/></svg>';
const LMS = 'https://lms.lernen.hamburg/pluginfile.php/1/mod_resource/content/0/';

test('Quellen: Titel und Link trennen und wieder zusammensetzen', () => {
  const t = `DGUV Vorschrift 17 § 5; Moodle VT4a LS02, Elektrotechnik: AB 4 – ${LMS}AB%204.pdf; Lernvideo „LSS“: https://www.youtube.com/watch?v=x`;
  const q = leseQuellen(t);
  assert.deepEqual(q.map((x) => [x.titel, x.url]), [['DGUV Vorschrift 17 § 5', ''], ['Moodle VT4a LS02, Elektrotechnik: AB 4', LMS + 'AB%204.pdf'], ['Lernvideo „LSS“', 'https://www.youtube.com/watch?v=x']]);
  assert.deepEqual(leseQuellen(schreibeQuellen(q)), q);
  assert.deepEqual(leseQuellen('Heft (siehe https://example.org/a)'), [{ titel: 'Heft (siehe https://example.org/a)', url: '' }]);
  assert.equal(schreibeQuellen([{ titel: 'a; b', url: 'https://example.org/x;y' }, { titel: '', url: '' }]), 'a, b – https://example.org/x%3By');
});

test('Import schneidet lange Quellen nicht mehr ab', () => {
  const quelle = `Moodle: A – ${LMS}${'a'.repeat(200)}.pdf; Moodle: B – ${LMS}${'b'.repeat(200)}.pdf`;
  const r = parseImport({ autor: 'T', agent: 'Mensch', aufgaben: [{ id: '1', typ: 'karte', lf: 'lf5', thema: 'x', frage: 'f', antwort: 'a', quelle }] });
  assert.equal(r.items[0].quelle, quelle);
});

test('Editor: Öffnen ohne Eingabe ändert keine einzige Aufgabe', () => {
  for (const it of BASIS_ITEMS) {
    assert.deepEqual(aenderungen(formAus(it), it), {}, it.id);
    assert.deepEqual(aufgabeAus(formAus(it), it).fehler, [], it.id);
  }
});

test('Editor: nur Geändertes wird eingereicht, Fehler nennen den Reiter', () => {
  const mc = { id: 'm', type: 'mc', lf: 'lf8', topic: 'Ohm', q: 'Einheit?', a: 'Ohm', options: ['Ohm', 'Volt'], quelle: 'Moodle: AB', niveau: 1 };
  const f = formAus(mc);
  assert.deepEqual(aenderungen({ ...f, a: 'Ω' }, mc), { a: 'Ω', options: ['Ω', 'Volt'] });
  assert.deepEqual(aenderungen({ ...f, quellen: [] }, mc), { quelle: '' });
  assert.equal(istInhaltlich({ quelle: '' }), false);
  assert.equal(istInhaltlich({ quelle: '', a: 'x' }), true);
  const teile = (g) => aufgabeAus(g, mc).fehler.map((x) => x.teil);
  assert.deepEqual(teile({ ...f, falsch: [''] }), ['inhalt']);
  assert.deepEqual(teile({ ...f, q: '{{U}} Volt?' }), ['werte']);
  assert.deepEqual(teile({ ...f, gArt: 'svg', svg: '<svg><script>x</script></svg>' }), ['grafik']);
  assert.deepEqual(teile({ ...f, quellen: [{ titel: 'x', url: 'javascript:alert(1)' }] }), ['einordnung']);

  const rechnung = { type: 'card', calc: true, lf: 'lf1', topic: 'x', q: 'I?', a: '7,25 A', ergebnis: { wert: 7.25, einheit: 'A', toleranz: 0.05 } };
  assert.deepEqual(aenderungen({ ...formAus(rechnung), ergWert: '7,5' }, rechnung), { ergebnis: { wert: 7.5, einheit: 'A', toleranz: 0.05 } });

  const b = aufgabeAus({ ...formAus({ type: 'beschriften', lf: 'lf5', topic: 'x', q: 'Beschrifte', bild: SVG, felder: [{ x: 1, y: 2, a: 'Linse' }, { x: 3, y: 4, a: 'Lampe' }], options: ['Linse', 'Lampe', 'Tor'] }) });
  assert.deepEqual(b.fehler, []);
  assert.deepEqual([b.aufgabe.a, b.aufgabe.options], ['1: Linse · 2: Lampe', ['Linse', 'Lampe', 'Tor']]);
});

test('Vergleich zeigt weggefallene und neue Wörter, Verlauf lässt sich zurückdrehen', () => {
  assert.deepEqual(wortVergleich('U = R · I', 'U = R · I in V').map((x) => [x.art, x.text]), [['gleich', 'U = R · I'], ['neu', ' in V']]);
  const w = wortVergleich('der alte Wert gilt', 'der neue Wert gilt nicht');
  assert.equal(w.filter((x) => x.art !== 'neu').map((x) => x.text).join(''), 'der alte Wert gilt');
  assert.equal(w.filter((x) => x.art !== 'weg').map((x) => x.text).join(''), 'der neue Wert gilt nicht');
  const v = [{ id: 'v3', felder: { a: { alt: 'b', neu: 'c' } } }, { id: 'v2', felder: { a: { alt: 'a', neu: 'b' }, erkl: { alt: null, neu: 'x' } } }, { id: 'v1', felder: { q: { alt: 'alt', neu: 'q' } } }];
  assert.deepEqual(standDavor({ q: 'q', a: 'c', erkl: 'x' }, v, 'v2'), { q: 'q', a: 'a' });
});

test('Moodle-Katalog entsteht aus den Quellen und findet Blätter über ihre Aufgaben', () => {
  assert.deepEqual(zerlegeTitel('Moodle VT4a LS02, PlanOrg, Arbeitsschutz: DGUV-215-310'), { kurs: 'LS02', bereich: 'PlanOrg, Arbeitsschutz', titel: 'DGUV-215-310' });
  assert.deepEqual(zerlegeTitel('Moodle: VT_LS06.pdf'), { kurs: '', bereich: '', titel: 'VT_LS06.pdf' });
  assert.deepEqual(zerlegeTitel('Lösungen: Moodle VT4a Wirtschaft und Gesellschaft, LS 7 Kaufvertrag: 02a LSG'), { kurs: 'Wirtschaft und Gesellschaft', bereich: 'LS 7 Kaufvertrag', titel: '02a LSG' });
  assert.equal(zerlegeTitel('', LMS + 'AB%204.pdf').titel, 'AB 4');
  const kaputt = `Moodle: A – ${LMS}ok.pdf; Moodle: B – ${LMS}`.padEnd(300, 'x');
  const items = [
    { id: 'a1', lf: 'lf8', topic: 'Schall', q: 'Was ist Pegel?', a: 'dB', quelle: `DIN 1; Moodle VT4a LS04, Beschallungstechnik: Begriffe – ${LMS}Begriffe.pdf` },
    { id: 'a2', lf: 'lf8', topic: 'Hall', q: 'Nachhall?', a: 's', quelle: `Moodle VT4a LS04, Beschallungstechnik: Begriffe – ${LMS}Begriffe.pdf` },
    { id: 'a3', lf: 'lf5', topic: 'x', q: 'y', a: 'z', quelle: kaputt },
    { id: 'a4', lf: 'lf5', topic: 'x', q: 'y', a: 'z', quelle: 'https://example.org/lms' },
  ];
  const b = moodleBlaetter(items);
  assert.deepEqual(b.map((x) => [x.titel, x.fach, x.aufgaben.length]), [['A', 'licht', 1], ['Begriffe', 'ton', 2]]);
  assert.deepEqual(sucheBlaetter(b, { such: 'nachhall' }).map((x) => x.titel), ['Begriffe']);
  assert.equal(sucheBlaetter(b, { such: 'a1', fach: 'licht' }).length, 0);
});
