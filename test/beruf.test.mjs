// Berufe: Veranstaltungstechnik bleibt Standard, Bild und Ton hat eigene Lernfelder, Fächer und Prüfung
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../src/data/curriculum.js';
import { faecher, fachById, fachVon, imLexikon } from '../src/data/faecher.js';
import { waehlbareBerufe, aktiverBeruf, berufWechsel, pruefungstag, fuerBeruf, jeBerufGezaehlt } from '../src/beruf.js';
import { normLf, parseImport } from '../src/importformat.js';
import { areaStats, fieldStats } from '../src/srs.js';
import { tagesaufgaben } from '../src/tagesplan.js';
import { heuteDran } from '../src/rechenwege.js';
import { makeEndless } from '../src/endless.js';
import { pfadAbschnitte } from '../src/pfad.js';
import { neuerTest, naechsteFrage, ergebnis } from '../src/einstufung.js';
import { modellAus } from '../src/lernmodell.js';
import { wortFuer, WOERTER } from '../src/spiele.js';
import { einstellungenMischen } from '../src/einstellungen-mischen.js';
import { BASIS_ITEMS } from '../src/data/basis.js';
import { Store } from '../src/store.js';

afterEach(() => c.setzeBeruf('vt'));
const leer = () => ({ settings: {}, state: {}, cards: {}, lessons: {}, materials: {}, days: {} });
const mc = (id, lf, topic) => ({ id, type: 'mc', lf, topic, q: `Frage ${id}?`, a: 'ja', options: ['ja', 'nein', 'vielleicht', 'selten'] });

test('Lernfelder: IDs eindeutig, jede Aufgabe gehört zu genau einem Beruf, Fächer decken alles ab', () => {
  assert.equal(Object.keys(c.fieldById).length, c.ALLE_FIELDS.length);
  for (const b of c.BERUFE) {
    c.setzeBeruf(b.id);
    assert.equal(c.FIELDS, b.fields);
    assert.equal(b.fields.length, 12);
    const summe = [...b.areas, ...b.pruefung.praktisch].reduce((n, a) => n + a.weight, 0);
    assert.equal(summe, 100, `${b.id}: Prüfungsteile ergeben 100 %`);
    for (const f of b.fields) {
      assert.equal(c.berufVonLf(f.id), b.id, f.id);
      assert.ok(f.areas.every((a) => c.areaById[a]) && f.topics.length && c.fieldWeight(f.id) > 0, f.id);
      for (const t of f.topics) assert.ok(faecher().some((x) => x.id === fachVon(f.id, t)), `${f.id} ${t}`);
    }
  }
  assert.equal(c.fieldLabel(c.fieldById.but3), 'LF 3');
  assert.equal(c.fieldLabel(c.fieldById.lf3), 'LF 3 (Veranstaltungstechnik)');
  c.setzeBeruf('gibt-es-nicht');
  assert.equal(c.BERUF.id, 'vt');
});

test('Wählbar: ohne Server und bei altem Server nur Veranstaltungstechnik, Admins sehen die Vorschau', () => {
  const s = (berufe, rolle, beruf) => ({ mode: 'server', berufe, konto: { rolle }, data: { settings: { beruf } } });
  const ids = (x) => waehlbareBerufe(x).map((b) => b.id);
  assert.deepEqual(ids({ mode: 'local', data: { settings: {} } }), ['vt']);
  assert.deepEqual(ids(s(null, 'admin')), ['vt']);
  assert.deepEqual(ids(s(['vt'], 'lernen')), ['vt']);
  assert.deepEqual(ids(s(['vt'], 'admin')), ['vt', 'but']);
  assert.deepEqual(ids(s(['vt', 'but'], 'lernen')), ['vt', 'but']);
  assert.equal(aktiverBeruf(s(['vt'], 'lernen', 'but')), 'vt', 'geschlossen: zurück zur Veranstaltungstechnik');
  assert.equal(aktiverBeruf(s(['vt', 'but'], 'lernen', 'but')), 'but');
  assert.equal(aktiverBeruf(s(['vt', 'but'], 'lernen')), 'vt');
});

test('Wechsel und zurück: Prüfungstag, Einstufung und Tagesrunde gehören zum Beruf, der Rest bleibt', () => {
  const vt = { examDay: '2027-05-20', minuten: 30, tagesplan: { tag: '2026-12-31', ids: ['a'] }, modell: { theta: { lf1: 1100 }, einstieg: { fragen: 24 } } };
  const but = { ...vt, ...berufWechsel(vt, 'but') };
  c.setzeBeruf('but');
  assert.deepEqual([but.beruf, but.examDay, but.tagesplan, but.modell.einstieg, but.minuten], ['but', undefined, undefined, undefined, 30]);
  assert.equal(but.modell.theta.lf1, 1100);
  assert.equal(pruefungstag(but), '2027-05-12');
  but.examDay = '2027-06-01';
  // wie gespeichert: ohne undefined
  const zurueck = JSON.parse(JSON.stringify({ ...but, ...berufWechsel(JSON.parse(JSON.stringify(but)), 'vt') }));
  c.setzeBeruf('vt');
  for (const k of Object.keys(vt)) assert.deepEqual(zurueck[k], vt[k], k);
  assert.equal(zurueck.jeBeruf.but.examDay, '2027-06-01');
  assert.deepEqual(berufWechsel(zurueck, 'vt'), {});
  assert.equal(pruefungstag(but), '2027-05-20', 'Bild und Ton wieder geschlossen: der Tag der Veranstaltungstechnik');
  assert.equal(pruefungstag({}), '2027-05-11');
});

test('Lernstand mitnehmen: Kommt der Beruf aus der Sicherung, kommt der Prüfungstag mit', () => {
  const q = { beruf: 'but', examDay: '2027-05-12' };
  assert.equal(einstellungenMischen({ examDay: '2027-05-11' }, q).examDay, '2027-05-12');
  assert.equal(einstellungenMischen({ beruf: 'vt', examDay: '2027-05-11' }, q).examDay, '2027-05-11');
  assert.equal('examDay' in einstellungenMischen({ examDay: '2027-05-11' }, { beruf: 'but' }), false);
});

test('Bild und Ton ohne und mit wenigen Aufgaben: nichts Fremdes, nichts Erzeugtes, kein Absturz', async () => {
  c.setzeBeruf('but');
  assert.deepEqual(fuerBeruf(BASIS_ITEMS), []);
  const voll = Object.fromEntries(['ohm', 'gewicht'].map((k) => [k, { frei: [{ tag: '2026-01-01', ok: true }], gefuehrt: 9, lektion: 'x' }]));
  assert.deepEqual(heuteDran({ rechenwege: voll }), []);
  for (const items of [[], fuerBeruf([...BASIS_ITEMS, mc('b1', 'but3', '3-Punkt-Ausleuchtung'), mc('b2', 'but5', 'Pressekodex'), mc('b3', 'butwiso', 'Sozialversicherung')])]) {
    const data = leer();
    const plan = tagesaufgaben(items, data, { examDay: pruefungstag({}), rechenwege: 3 });
    assert.equal(plan.round.length, items.length);
    assert.equal(areaStats(fieldStats(items, data)).length, 2);
    pfadAbschnitte(items, data, {});
    const t = neuerTest(modellAus({}));
    assert.equal(!!naechsteFrage(items, t, { meiden: new Set() }), items.length > 0);
    assert.ok(ergebnis(t).every((w) => w.id.startsWith('but')));
    const mehr = await makeEndless({ data, lernItems: items }, { noCalc: false })();
    assert.ok(mehr.every((it) => it.lf.startsWith('but')), 'keine Formel-Aufgaben aus der Veranstaltungstechnik');
  }
});

test('Lexikon und Fachwort: Bild und Ton sieht nur passende Fächer, Veranstaltungstechnik alles wie bisher', () => {
  const mein = wortFuer('tag:2026-12-31');
  assert.ok(WOERTER.every((w) => imLexikon({ fach: w.fachId })));
  c.setzeBeruf('but');
  assert.ok(imLexikon({ fach: 'ton' }) && imLexikon({ fach: 'bt-ton' }) && imLexikon({}));
  assert.ok(!imLexikon({ fach: 'montage' }) && !imLexikon({ fach: 'elektro' }));
  for (let i = 0; i < 40; i++) assert.ok(['medien', 'ton', 'licht', 'netzwerk', 'wirtschaft'].includes(wortFuer('tag:' + i).fachId));
  c.setzeBeruf('vt');
  assert.ok(!imLexikon({ fach: 'bt-ton' }));
  assert.equal(wortFuer('tag:2026-12-31'), mein);
  assert.equal(fachById['bt-ton'].name, 'Tonproduktion');
});

test('Import: Lernfelder für Bild und Ton, „LF 3“ bleibt Veranstaltungstechnik', () => {
  assert.deepEqual(['but3', 'BuT LF 3', 'but-11', 'BuT WiSo', 'LF 3', 'wiso', 'but12', 'but'].map(normLf), ['but3', 'but3', 'but11', 'butwiso', 'lf3', 'wiso', '', '']);
  const r = parseImport({ format: 'pruefungsplaner-aufgaben', version: 1, autor: 'Test', agent: 'Mensch', aufgaben: [{ id: 'a1', typ: 'karte', lf: 'but5', thema: 'Pressekodex', frage: 'F?', antwort: 'A', erklaerung: 'E', quelle: 'Q' }] });
  assert.deepEqual(r.fehler, []);
  assert.equal(r.items[0].lf, 'but5');
  assert.ok(!r.hinweise.some((h) => /Standardthema/.test(h)));
});

test('Import-Vorschau zählt je Beruf, auch 0', () => {
  const zahlen = (items) => jeBerufGezaehlt(items).map((b) => [b.kurz, b.n]);
  assert.deepEqual(zahlen([{ lf: 'lf4' }, { lf: 'wiso' }, { lf: 'butwiso' }]), [['Veranstaltungstechnik', 2], ['Bild und Ton', 1]]);
  assert.deepEqual(zahlen([{ lf: 'lf4' }]), [['Veranstaltungstechnik', 1], ['Bild und Ton', 0]]);
});

test('Korrekturen: Hinweis nur für Aufgaben aus dem eigenen Beruf', () => {
  const s = new Store();
  Object.assign(s, { mode: 'server', konto: { rolle: 'lernen' }, berufe: ['vt', 'but'], schedule: () => Promise.resolve() });
  s.data = { ...leer(), settings: { beruf: 'but', taskVersions: { a: 1, b: 1 } } };
  s.setTasks({ stand: 2, aufgaben: [{ ...mc('a', 'lf1', 'x'), version: 2 }, { ...mc('b', 'but1', 'x'), version: 2 }] });
  assert.deepEqual(s.data.settings.korrigiert.map((k) => k.id), ['b']);
  assert.deepEqual(s.data.settings.taskVersions, { a: 2, b: 2 });
});
