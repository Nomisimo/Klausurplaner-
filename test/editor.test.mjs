import test from 'node:test';
import assert from 'node:assert/strict';
import { leseQuellen, schreibeQuellen } from '../src/quellen.js';
import { formAus, aufgabeAus, aenderungen } from '../src/editor-form.js';
import { wortVergleich, standDavor, istInhaltlich } from '../src/unterschied.js';
import { appLink, artVon, dokumentZu, findeBlaetter, kursUrl, moodleBlaetter, quellenListe, stelle, sucheBlaetter, zerlegeTitel } from '../src/moodle.js';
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

const KURS = 'https://lms.lernen.hamburg/course/view.php?id=';
const SEITE = 'https://lms.lernen.hamburg/mod/resource/view.php?id=9';
const VERZEICHNIS = {
  kurse: { LS03: { titel: 'VT4a LS03', url: KURS + 3 } },
  faecher: { ton: [{ titel: 'LS04: Beschallungstechnik', url: KURS + 4 }], wirtschaft: [{ titel: 'Kurs Wirtschaft und Gesellschaft', url: KURS + 7 }] },
  dokumente: [
    { url: LMS + 'ASR-A1-3.pdf', titel: 'ASR-A1-3', kurs: 'LS03', bereich: 'PlanOrg' },
    { url: LMS + '%C3%BCbung.pdf', titel: 'Übung Leitungsdimensionierung', kurs: 'LS03', bereich: 'Elektrotechnik', stichworte: 'Häufung Verlegeart' },
    { url: LMS + 'RCD.pdf', titel: 'Info RCD', kurs: 'LS04', bereich: 'Elektrotechnik' },
    { url: LMS + 'Licht1.pdf', titel: 'Feuerlöscher Beispiel', kurs: 'LS03', bereich: 'Montagetechnik' },
    { url: LMS + 'Licht2.pdf', titel: 'Feuerlöscher Beispiel Lösung', kurs: 'LS03', bereich: 'Montagetechnik' },
  ],
};

test('Moodle-Verzeichnis: Dokumente ohne Aufgaben, Kurs-Links und Seiten, hinter denen eine Datei steckt', () => {
  const items = [
    { id: 'a1', lf: 'lf3', topic: 'Zeichen', q: 'Was heißt W012?', a: 'Spannung', quelle: `Moodle VT4a LS03, PlanOrg: ASR A1.3 Sicherheitszeichen, Seite 4 – ${SEITE}` },
    { id: 'a2', lf: 'lf2', topic: 'Leitungen', q: 'Querschnitt?', a: '2,5', quelle: `Neu geschrieben zum Thema (Ausbau): Moodle VT4a LS03, Elektrotechnik: Übung – ${LMS}u%CC%88bung.pdf` },
  ];
  const b = moodleBlaetter(items, VERZEICHNIS);
  assert.equal(b.length, 5); // beide Quellen gehören zu Dokumenten aus dem Verzeichnis
  assert.deepEqual(b.filter((x) => x.aufgaben.length).map((x) => x.titel).sort(), ['ASR-A1-3', 'Übung Leitungsdimensionierung']);
  assert.equal(b.find((x) => x.titel === 'Info RCD').fach, 'elektro');
  // Mehrere mögliche Dateien: nicht raten, die Moodle-Seite bleibt
  assert.equal(dokumentZu({ titel: 'Moodle VT4a LS03, Montagetechnik: Feuerlöscher', url: SEITE }, VERZEICHNIS).url, SEITE);
  // Kennt das Verzeichnis die Seite, zählt sie und nicht der Titel
  const mitSeite = { ...VERZEICHNIS, dokumente: [...VERZEICHNIS.dokumente, { url: LMS + 'x.pdf', titel: 'Anders', kurs: 'LS03', bereich: '', seite: SEITE }] };
  assert.equal(dokumentZu({ titel: 'Moodle VT4a LS03, Montagetechnik: Feuerlöscher', url: SEITE }, mitSeite).url, LMS + 'x.pdf');
  const ordner = { dokumente: ['AA 3 Schaltung', 'AA 3 Schaltung Lösung'].map((titel, i) => ({ url: LMS + i + '.pdf', titel, kurs: 'LS02', bereich: '', seite: SEITE })) };
  assert.equal(dokumentZu({ titel: 'Lösung nach: AA 3 Schaltung Lösung', url: SEITE }, ordner).url, LMS + '1.pdf');
  assert.equal(kursUrl('LS 3', VERZEICHNIS), KURS + 3);
  assert.equal(kursUrl('LS04', VERZEICHNIS), KURS + 4);
  assert.equal(kursUrl('WuG', VERZEICHNIS), KURS + 7);
  assert.equal(kursUrl('LS05', VERZEICHNIS), '');
  assert.equal(kursUrl('LS04', null), '');
});

test('Moodle-Suche: Schreibweisen, Abkürzungen, Tippfehler, Inhalt und Reihenfolge', () => {
  const b = moodleBlaetter([], VERZEICHNIS);
  const titel = (such) => findeBlaetter(b, such).map((x) => x.blatt.titel);
  assert.deepEqual(titel('ls 4 rcd'), ['Info RCD']);
  assert.deepEqual(titel('FI'), ['Info RCD']);
  assert.deepEqual(titel('uebung'), ['Übung Leitungsdimensionierung']);
  assert.deepEqual(titel('Leitungsdimensonierng'), ['Übung Leitungsdimensionierung']);
  assert.deepEqual(titel('asr a1.3'), ['ASR-A1-3']);
  assert.equal(titel('feuerlöscher').length, 2);
  assert.deepEqual(titel('gibtesnicht'), []);
  assert.equal(findeBlaetter(b, 'verlegeart')[0].treffer.inhalt, 'verlegeart');
  assert.deepEqual(['AB 4 Licht', 'AB 4 Licht - Lösung', 'AA2 Info RCD', 'Stundenplan'].map(artVon), ['blatt', 'loesung', 'info', 'info']);
});

test('Quellen kurz und als Liste, auch zwei in einem Satz und ohne brauchbaren Link', () => {
  const q = quellenListe(
    `DIN EN ISO 7010; Arbeitsblatt-Aufgabe (original, umformuliert, Aufgabe 3): Moodle VT4a LS03, Elektrotechnik: x – ${LMS}%C3%BCbung.pdf; Lösung nach: VT_AA_1 (1) – ${LMS}VT.pdf; Moodle VT4a LS03, PlanOrg: ASR A1.3, Seite 4 – ${SEITE} und LS04, Elektrotechnik – ${SEITE}1; Moodle VT4a LS04, Elektrotechnik: Info RCD – https://lms.lernen.hamburg/course/view.php (Kurs LS04); Lernvideo „LSS“: https://www.youtube.com/watch?v=x`,
    VERZEICHNIS,
  );
  assert.deepEqual(
    q.map((x) => [x.titel, x.neben]),
    [
      ['DIN EN ISO 7010', ''],
      ['Übung Leitungsdimensionierung', 'LS03 · Elektrotechnik · Aufgabe 3, umformuliert'],
      ['VT AA 1', 'Lösung'],
      ['ASR-A1-3', 'LS03 · PlanOrg · Seite 4'],
      ['Elektrotechnik', 'LS04 · Elektrotechnik'],
      ['Info RCD', 'LS04 · Elektrotechnik'],
      ['LSS', 'Lernvideo'],
    ],
  );
  assert.equal(q[5].url, LMS + 'RCD.pdf');
});

test('Stelle im Kurs: genau mit Auskunft vom Server, sonst so nah wie möglich', () => {
  const datei = 'https://lms.lernen.hamburg/pluginfile.php/7001/mod_resource/content/1/a.pdf';
  const s = (d, stellen) => stelle({ kurs: 'LS03', ...d }, VERZEICHNIS, stellen);
  const stellen = { module: { 91: [500, 'Licht-Info & Ton'] }, kontext: { 7001: 91 } };
  assert.deepEqual(s({ url: datei }, stellen), {
    url: 'https://lms.lernen.hamburg/course/section.php?id=500#module-91:~:text=Licht%2DInfo%20%26%20Ton',
    genau: true,
    app: KURS + '3&sectionid=500',
  });
  assert.equal(s({ url: datei, seite: SEITE }, null).url, KURS + '3#module-9');
  assert.deepEqual(s({ url: datei }, null), { url: KURS + 3, genau: false, app: KURS + 3 });
  assert.equal(s({ url: 'https://www.youtube.com/watch?v=x', seite: 'https://lms.lernen.hamburg/mod/url/view.php?id=91' }, stellen).app, KURS + '3&sectionid=500');
  assert.equal(stelle({ url: datei, kurs: 'LS05' }, VERZEICHNIS, stellen), null);
  assert.equal(appLink(KURS + '3&sectionid=5'), 'moodlemobile://https://lms.lernen.hamburg?redirect=https%3A%2F%2Flms.lernen.hamburg%2Fcourse%2Fview.php%3Fid%3D3%26sectionid%3D5');
});

test('Moodle-Tab ohne Stundenpläne und Abgabeordner, Lerninhalte bleiben', () => {
  const d = (titel, url) => ({ titel, url, kurs: 'LS03', bereich: 'Allgemeines' });
  const dokumente = [
    d('Stundenplan_LS03_neu', LMS + 's1.pdf'),
    d('Stundenpläne 2026', LMS + 's2.pdf'),
    d('Abgabe Fragenkatalog', 'https://lms.lernen.hamburg/mod/assign/view.php?id=1'),
    d('Arbeitsauftrag Patchplan', 'https://lms.lernen.hamburg/mod/assign/view.php?id=2'),
    d('Materialliste', LMS + 'm.pdf'),
  ];
  assert.deepEqual(moodleBlaetter([], { ...VERZEICHNIS, dokumente }).map((b) => b.titel).sort(), ['Arbeitsauftrag Patchplan', 'Materialliste']);
  // Verlinkt eine Aufgabe darauf, bleibt es stehen
  const it = { id: 'a', lf: 1, quelle: `Moodle VT4a LS03, Allgemeines: Stundenplan_LS03_neu – ${LMS}s1.pdf` };
  assert.equal(moodleBlaetter([it], { ...VERZEICHNIS, dokumente }).length, 3);
});
