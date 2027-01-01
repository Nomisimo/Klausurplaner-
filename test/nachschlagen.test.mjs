import test from 'node:test';
import assert from 'node:assert/strict';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { faecher as faecherVon } from '../src/data/faecher.js';
import { pruefeNachschlag, ergaenzeNachschlag } from '../src/inhalte.js';

// passendeEintraege steckt in einer .jsx-Datei; die Logik hier nachgebaut wäre doppelt, daher nur Daten und Prüfung.
test('Eingebaute Einträge: eindeutige ids, bekanntes Fach, Quelle', () => {
  const ids = new Set();
  const faecher = new Set(faecherVon().map((f) => f.id));
  for (const e of NACHSCHLAGEWERK) {
    assert.ok(!ids.has(e.id), e.id);
    ids.add(e.id);
    assert.ok(faecher.has(e.fach), e.id);
    assert.ok(e.quelle, e.id);
    if (e.tabelle) for (const z of e.tabelle.zeilen) assert.equal(z.length, e.tabelle.kopf.length, e.id);
  }
  assert.ok(ids.has('brandklassen'));
});

test('Lexikon vom Server wird geprüft', () => {
  const r = pruefeNachschlag({ eintraege: [{ id: 'x', titel: 'X', stichworte: ['a', 3], tabelle: { kopf: ['a'], zeilen: [['1']] } }, { id: 'brandklassen', titel: 'B', aus: true }] });
  assert.equal(r.eintraege.length, 2);
  assert.deepEqual(r.eintraege[0].stichworte, ['a']);
  assert.equal(r.eintraege[1].aus, true);
  assert.throws(() => pruefeNachschlag({ eintraege: [{ titel: 'ohne id' }] }));
  assert.throws(() => pruefeNachschlag({}));
});

test('Lexikon-Datei ergänzt: gleiche id ersetzt, alle anderen Einträge bleiben', () => {
  const alt = { eintraege: [{ id: 'vt', titel: 'VT' }, { id: 'aus', titel: 'Aus', aus: true }, { id: 'x', titel: 'alt' }] };
  const neu = { eintraege: [{ id: 'x', titel: 'neu' }, { id: 'bt', titel: 'BT' }] };
  assert.deepEqual(ergaenzeNachschlag(alt, neu).eintraege.map((e) => [e.id, e.titel]), [['vt', 'VT'], ['aus', 'Aus'], ['x', 'neu'], ['bt', 'BT']]);
  assert.equal(ergaenzeNachschlag(alt, neu).eintraege[1].aus, true);
  assert.equal(alt.eintraege[2].titel, 'alt');
  assert.deepEqual(ergaenzeNachschlag(null, neu), neu); // noch keine Fassung auf dem Server
});

test('Jedes Standardthema hat einen festen Eintrag, Schaubilder sind sauberes SVG, Verweise stimmen', async () => {
  const { FIELDS } = await import('../src/data/curriculum.js');
  const { safeSvg } = await import('../src/importformat.js');
  const ids = new Set(NACHSCHLAGEWERK.map((e) => e.id));
  for (const t of FIELDS.flatMap((f) => f.topics)) assert.ok(NACHSCHLAGEWERK.some((e) => (e.themen || []).includes(t)), t);
  for (const e of NACHSCHLAGEWERK) {
    if (e.grafik) assert.ok(safeSvg(e.grafik), e.id);
    for (const s of e.siehe || []) assert.ok(ids.has(s), `${e.id} → ${s}`);
  }
  assert.ok(NACHSCHLAGEWERK.find((e) => e.id === 'ohm-leistung').grafik);
});

test('Lexikon vom Server: Schaubild, Themen, Siehe auch', () => {
  const r = pruefeNachschlag({ eintraege: [{ id: 'x', titel: 'X', themen: ['Dimmer'], siehe: ['dmx512'], grafik: '<svg xmlns="http://www.w3.org/2000/svg"></svg>', bildtext: 'B' }] });
  assert.deepEqual(r.eintraege[0].themen, ['Dimmer']);
  assert.equal(r.eintraege[0].bildtext, 'B');
  assert.throws(() => pruefeNachschlag({ eintraege: [{ id: 'y', titel: 'Y', grafik: '<svg><script>x</script></svg>' }] }));
});

test('Material: bekannte Einträge, sichere Links ohne Dopplung, nichts aus der Schul-Moodle', async () => {
  const { MATERIAL, MAX_MATERIAL, materialZu, hatVideo } = await import('../src/data/lexikon-material.js');
  const ids = new Set(NACHSCHLAGEWERK.map((e) => e.id));
  for (const [id, liste] of Object.entries(MATERIAL)) {
    assert.ok(ids.has(id) || id.startsWith('bt-'), id); // Bild und Ton liegt auf dem Server
    assert.ok(liste.length <= MAX_MATERIAL, id);
    assert.equal(new Set(liste.map((m) => m.url)).size, liste.length, id);
    for (const m of liste) {
      assert.ok(['video', 'seite'].includes(m.art) && m.titel, id);
      assert.match(m.url, /^https:\/\//);
      assert.doesNotMatch(m.url, /lms\.lernen\.hamburg|sharepoint|taskcards|conceptboard/);
    }
  }
  assert.deepEqual(materialZu('constructor'), []);
  assert.ok(hatVideo('rcd') && !hatVideo('scheinwerfer-sicherheit'));
});

test('Videos: vorladen nur, wenn die Verbindung sicher nicht mobil ist', async () => {
  const { darfVorladen } = await import('../src/video.js');
  const android = 'Mozilla/5.0 (Linux; Android 15) Chrome/150 Mobile Safari/537.36';
  const nav = (userAgent, connection, rest) => ({ userAgent, connection, onLine: true, maxTouchPoints: 0, ...rest });
  assert.ok(darfVorladen(nav(android, { type: 'wifi' }), false));
  assert.ok(!darfVorladen(nav(android, { type: 'cellular' }), false));
  assert.ok(!darfVorladen(nav(android, { type: 'wifi', saveData: true }), false));
  assert.ok(!darfVorladen(nav(android, { type: 'unknown' }), false));
  assert.ok(!darfVorladen(nav('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148'), false));
  assert.ok(!darfVorladen(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', undefined, { maxTouchPoints: 5 }), false));
  assert.ok(darfVorladen(nav('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), false));
  assert.ok(darfVorladen(nav('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', { effectiveType: '4g' }), false));
  assert.ok(darfVorladen(nav(android, { type: 'cellular' }), true));
  assert.ok(!darfVorladen(nav(android, { type: 'wifi' }, { onLine: false }), true));
});

test('Videos: Player-Adressen für YouTube und Vimeo, sonst Link nach außen', async () => {
  const { einbettung, spieltInApp } = await import('../src/video.js');
  const src = (u) => (einbettung(u) || {}).src;
  assert.match(src('https://www.youtube.com/watch?v=pumMJ_8VwRo&t=220s'), /^https:\/\/www\.youtube-nocookie\.com\/embed\/pumMJ_8VwRo\?.*start=220/);
  assert.match(src('https://youtu.be/uIDQLMgJZrw?t=1m5s'), /embed\/uIDQLMgJZrw\?.*start=65/);
  assert.match(src('https://www.youtube.com/playlist?list=PLHZD33csOYTQ-x'), /embed\/videoseries\?.*list=PLHZD33csOYTQ-x/);
  assert.match(src('https://vimeo.com/328401888'), /^https:\/\/player\.vimeo\.com\/video\/328401888\?/);
  for (const u of ['https://www.ardmediathek.de/video/x', 'https://youtube.com.example.org/watch?v=pumMJ_8VwRo', 'https://www.youtube.com/watch?v=a/../b', 'http://youtu.be/uIDQLMgJZrw', 'javascript:alert(1)', '']) assert.equal(einbettung(u), null, u);
  // Direkt eingebettet spielt nichts von allein los
  for (const u of ['https://youtu.be/uIDQLMgJZrw', 'https://vimeo.com/328401888']) {
    assert.doesNotMatch(src(u), /autoplay/);
    assert.match(einbettung(u, true).src, /autoplay=1/);
  }
  const w = (protocol, rest) => ({ location: { protocol }, ...rest });
  assert.ok(spieltInApp(w('https:')) && spieltInApp(w('file:', { ppDesktop: {} })));
  assert.ok(!spieltInApp(w('file:')) && !spieltInApp(w('https:', { claude: {} })));
});

test('Moodle-Links: Abschnitt „lexikon“ wird geprüft und behalten', async () => {
  const { pruefeMoodle } = await import('../src/inhalte.js');
  const r = pruefeMoodle({ lexikon: { rcd: [{ titel: 'Info', url: 'https://example.org/a.pdf', kurs: 'LS05', x: 1 }, { titel: 'böse', url: 'javascript:alert(1)' }], leer: [] } });
  assert.deepEqual(r.lexikon, { rcd: [{ titel: 'Info', url: 'https://example.org/a.pdf', kurs: 'LS05' }] });
  assert.equal(pruefeMoodle({ faecher: { licht: [{ titel: 'a', url: 'https://example.org' }] } }).lexikon, undefined);
  assert.throws(() => pruefeMoodle({ lexikon: { rcd: 'x' } }));
});
