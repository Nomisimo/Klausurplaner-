import test from 'node:test';
import assert from 'node:assert/strict';
import { quellenVon, filterItems, gruppen, quelleKey } from '../src/importformat.js';
import { fachVon, themenImFach, faecher as faecherVon } from '../src/data/faecher.js';
import { pruefeMoodle } from '../src/inhalte.js';
import { BASIS_ITEMS } from '../src/data/basis.js';
import { FORMULAS } from '../src/data/formulas.js';
import { genTask } from '../src/endless.js';

test('Quellen werden zum Filtern vereinfacht', () => {
  assert.deepEqual(quellenVon({ quelle: 'DIN EN 50678 (VDE 0701), DIN EN 50699 (VDE 0702); DGUV Vorschrift 3' }), ['DIN EN 50678', 'DIN EN 50699', 'DGUV Vorschrift 3']);
  assert.deepEqual(quellenVon({ quelle: 'BGB §§ 104–110, 145 ff., 305b' }), ['BGB']);
  assert.deepEqual(quellenVon({ quelle: 'DGUV Regel 100-500 Kap. 2.8 (Lastaufnahme)' }), ['DGUV Regel 100-500']);
  assert.deepEqual(quellenVon({ quelle: 'https://www.dguv.de/a/b.pdf; ASR A2.1' }), ['dguv.de', 'ASR A2.1']);
  assert.deepEqual(quellenVon({ src: 'basis' }), ['Grundbestand']);
  assert.deepEqual(quellenVon({ src: 'material' }), []);
});

test('Aufgabe fällt erst weg, wenn alle ihre Quellen abgewählt sind', () => {
  const a = { id: 'a', quelle: 'DIN A; DGUV B' };
  const b = { id: 'b', quelle: 'DIN A' };
  const c = { id: 'c' };
  const items = [a, b, c];
  assert.deepEqual(filterItems(items, [quelleKey('DIN A')]).map((x) => x.id), ['a', 'c']);
  assert.deepEqual(filterItems(items, [quelleKey('DIN A'), quelleKey('DGUV B')]).map((x) => x.id), ['c']);
  const g = gruppen(items);
  assert.equal(g.quellen.find((x) => x.name === 'DIN A').n, 2);
});

test('Jede Aufgabe des Grundbestands hat ein Fach, jedes Fach hat Themen', () => {
  const ids = new Set(faecherVon().map((f) => f.id));
  for (const it of BASIS_ITEMS) assert.ok(ids.has(fachVon(it.lf, it.topic)), it.id);
  for (const f of faecherVon()) assert.ok(themenImFach(f.id, BASIS_ITEMS).length > 0, f.id);
});

test('Rechenaufgaben aus dem Formelkatalog haben eine Quelle', () => {
  for (const f of FORMULAS) assert.match(genTask(f).quelle, /Grossigk/);
});

test('Moodle-Links: nur http(s), Format wird geprüft', () => {
  const m = pruefeMoodle({ faecher: { licht: [{ titel: 'LS01', url: 'https://example.org/k' }, { titel: 'böse', url: 'javascript:alert(1)' }] } });
  assert.deepEqual(m.faecher.licht, [{ titel: 'LS01', url: 'https://example.org/k' }]);
  assert.throws(() => pruefeMoodle({ faecher: { licht: [{ url: 'ftp://x' }] } }));
  assert.throws(() => pruefeMoodle([1]));
  const v = pruefeMoodle({ kurse: { LS01: { titel: 'a', url: 'https://example.org/k' }, x: { url: 'javascript:1' } }, dokumente: [{ url: 'https://example.org/d', titel: 'D', kurs: 'LS01', art: 'video' }, { url: 'javascript:1' }] });
  assert.deepEqual(Object.keys(v.kurse), ['LS01']);
  assert.deepEqual(v.dokumente, [{ url: 'https://example.org/d', titel: 'D', kurs: 'LS01', bereich: '', art: 'video' }]);
});

import { parseImport } from '../src/importformat.js';
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><rect width="100" height="50"/></svg>';
const datei = (a) => ({ autor: 'Test', agent: 'Mensch', aufgaben: [{ lf: 'lf5', thema: 'Optik und Scheinwerfertypen', erklaerung: 'e', quelle: 'q', ...a }] });

test('beschriften: Felder, Begriffe und Ablenker', () => {
  const r = parseImport(datei({ id: 'b1', typ: 'beschriften', frage: 'Beschriften', grafik: { svg: SVG, loesung: SVG.replace('100', '90') }, felder: [{ x: 10, y: 20, antwort: 'Linse' }, { x: 80, y: 50, antwort: 'Lampe' }], falsch: ['Linse', 'Barndoor'] }));
  assert.deepEqual(r.fehler, []);
  const it = r.items[0];
  assert.equal(it.type, 'beschriften');
  assert.deepEqual(it.options, ['Linse', 'Lampe', 'Barndoor']);
  assert.equal(it.a, '1: Linse · 2: Lampe');
  assert.ok(it.bildLoesung);
  assert.match(parseImport(datei({ typ: 'beschriften', frage: 'x', grafik: { svg: SVG }, felder: [{ x: 101, y: 0, antwort: 'a' }, { x: 1, y: 1, antwort: 'b' }] })).fehler[0], /Prozent/);
  assert.match(parseImport(datei({ typ: 'beschriften', frage: 'x', felder: [{ x: 1, y: 1, antwort: 'a' }, { x: 2, y: 2, antwort: 'b' }] })).fehler[0], /grafik/);
});

test('Lösungsgrafik nur mit sauberem SVG', () => {
  const r = parseImport(datei({ typ: 'karte', frage: 'f', antwort: 'a', grafik: { svg: SVG, loesung: '<svg><script>x</script></svg>' } }));
  assert.equal(r.items[0].bildLoesung, undefined);
  assert.ok(r.hinweise.some((h) => /loesung/.test(h)));
});
