import test from 'node:test';
import assert from 'node:assert/strict';
import { WABEN } from '../src/data/waben.js';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { begriffe, wabeVon, wabeFuer, naechsteWabe, passende, pruefeWort, punkteFuer, plaetze, zielFuer, stufeBei, STUFEN } from '../src/waben.js';
import { setzeBeruf } from '../src/data/curriculum.js';

test('Waben: Begriff aus dem Lexikon, 5 bis 8 Buchstaben, alle Wörter gültig', () => {
  assert.ok(WABEN.length > 100);
  const fach = begriffe(NACHSCHLAGEWERK);
  for (const [wort, mitte, woerter] of WABEN) {
    const b = new Set(wort);
    assert.ok(fach.has(wort) && b.size >= 5 && b.size <= 8 && b.has(mitte), wort);
    const l = woerter.split(' ');
    assert.ok(l.includes(wort) && l.length >= 25, wort);
    for (const w of l) assert.ok(w.length >= 4 && w.includes(mitte) && [...w].every((c) => b.has(c)), `${wort}: ${w}`);
  }
});

test('Gleicher Schlüssel, gleiche Wabe, auch zwischen Berufen', () => {
  assert.equal(wabeFuer('s1').wort, wabeFuer('s1').wort);
  const gemischt = () => Array.from({ length: 30 }, (_, i) => wabeFuer('s' + i, true).wort);
  const vt = gemischt();
  assert.ok(new Set(vt).size > 15);
  setzeBeruf('but');
  assert.deepEqual(gemischt(), vt);
  assert.ok(passende().length > 20);
  setzeBeruf('vt');
});

test('Eingaben prüfen und werten', () => {
  const w = wabeVon('CANDELA'); // Mitte D
  assert.match(pruefeWort(w, 'ADE', []).text, /4 Buchstaben/);
  assert.match(pruefeWort(w, 'LACEN', []).text, /Ohne D/);
  assert.match(pruefeWort(w, 'DDDD', []).text, /Wortliste/);
  assert.match(pruefeWort(w, 'ADEL', ['ADEL']).text, /schon/);
  assert.deepEqual(pruefeWort(w, 'ADEL', []), { ok: true, punkte: 1, fach: false, alle: false });
  assert.equal(punkteFuer(w, 'ADELN'), 5);
  assert.deepEqual(pruefeWort(w, 'CANDELA', []), { ok: true, punkte: 17, fach: true, alle: true });
});

test('Allein: erst neue Waben, dann wieder von vorn; Stufen bis zum Ziel', () => {
  const alle = passende().map(([w]) => w);
  assert.equal(naechsteWabe(alle.slice(1)).wort, alle[0]);
  assert.ok(alle.includes(naechsteWabe(alle).wort));
  const ziel = zielFuer(wabeVon('CANDELA'));
  assert.equal(stufeBei(0, ziel).nr, 0);
  assert.equal(stufeBei(ziel - 1, ziel).nr, STUFEN.length - 2);
  assert.deepEqual(stufeBei(ziel + 50, ziel), { nr: STUFEN.length - 1, name: 'Meister', naechste: null });
});

test('Felder liegen nebeneinander und nie aufeinander', () => {
  for (const n of [4, 5, 6, 7]) {
    const l = [[0, 0], ...plaetze(n)].map(String);
    assert.equal(new Set(l).size, n + 1);
  }
});
