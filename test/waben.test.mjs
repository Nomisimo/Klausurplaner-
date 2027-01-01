import test from 'node:test';
import assert from 'node:assert/strict';
import { WABEN } from '../src/data/waben.js';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { begriffe, wabeVon, wabeFuer, naechsteWabe, passende, pruefeWort, punkteFuer, plaetze, zielFuer, stufeBei, STUFEN } from '../src/waben.js';
import { wischen, DOPPEL } from '../src/wischen.js';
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

// Felder mit Höhe 100: 0 Mitte, 1 oben, 2 oben links, 3 oben rechts, 4 unten links, 5 unten rechts, 6 unten
const ORTE = (n = 6) => [[0, 0], ...plaetze(n)].map(([x, y]) => [x * 115.47, y * 100]);
// Zieht durch die Punkte, je Schritt 10 ms. Eine Zahl heißt: so viele ms stehen bleiben
function zieh(...weg) {
  const o = ORTE();
  const l = [];
  const w = wischen(o, 40, (i) => l.push(i));
  let t = 0;
  let p = null;
  for (const z of weg) {
    if (!Array.isArray(z)) w.uhr((t += z));
    else {
      const von = p || z;
      for (let k = 1; k <= 8; k++) w.punkt(von[0] + ((z[0] - von[0]) * k) / 8, von[1] + ((z[1] - von[1]) * k) / 8, (t += 10));
      p = z;
    }
  }
  return { l, gewischt: w.ende() };
}

test('Wischen: Anfang, Ende und Knicke gelten, gerade Durchfahrt nicht', () => {
  const o = ORTE();
  assert.deepEqual(zieh(o[1], o[3], o[5]), { l: [1, 3, 5], gewischt: true }, 'außen herum');
  assert.deepEqual(zieh(o[1], o[6]).l, [1, 6], 'quer über die Mitte');
  assert.deepEqual(zieh(o[1], o[0], o[5]).l, [1, 0, 5], 'in der Mitte abgebogen');
  assert.deepEqual(zieh(o[1], o[0], 200, o[6]).l, [1, 0, 6], 'in der Mitte kurz geblieben');
  assert.deepEqual(zieh(o[1], o[3], o[1]).l, [1, 3, 1], 'hin und zurück');
  assert.deepEqual(zieh(o[2], o[0], DOPPEL, o[6]).l, [2, 0, 0, 6], 'lange geblieben: doppelt');
  assert.deepEqual(zieh(o[1], o[3], [o[3][0] + 90, o[3][1]]).l, [1, 3], 'neben der Wabe losgelassen');
});

test('Tippen ist kein Wischen, auch wenn der Finger wackelt oder lange drückt', () => {
  const o = ORTE();
  assert.deepEqual(zieh(o[1], [o[1][0] + 12, o[1][1] + 8], 1500), { l: [], gewischt: false });
});

test('Felder: Nachbarn überall gleich weit auseinander, keins liegt einzeln', () => {
  for (const n of [4, 5, 6, 7]) {
    const l = [[0, 0], ...plaetze(n)].map(String);
    assert.equal(new Set(l).size, n + 1);
    const o = ORTE(n);
    for (const a of o) {
      const d = o.filter((b) => b !== a).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]));
      assert.ok(Math.abs(Math.min(...d) - 100) < 0.5);
    }
  }
});
