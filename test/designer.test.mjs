import test from 'node:test';
import assert from 'node:assert/strict';
import { TEILE, STANDARD, avatarNormal, avatarSvg, teilFrei, teilSichtbar, zufallsAvatar } from '../src/antje/designer.js';
import { BAUKASTEN } from '../src/antje/baukasten.js';
import { ladeMotiv } from '../src/antje/figur.js';
import { OUTFITS, outfitVon } from '../src/data/sammelkarten.js';

const teile = JSON.parse(await ladeMotiv('baukasten', { baukasten: BAUKASTEN }));
const bild = (a) => avatarSvg(a, teile);

test('Der Baukasten hat zu jeder Auswahl ein Teil und keines zu viel', () => {
  assert.deepEqual(Object.keys(teile.kopf).sort(), Object.keys(TEILE.gesicht.teile).sort());
  assert.deepEqual(Object.keys(teile.koerper).sort(), Object.keys(TEILE.koerper.teile).sort());
  assert.deepEqual(['muetze', ...Object.keys(teile.hut)].sort(), Object.keys(TEILE.kopf.teile).sort());
});

test('Jedes Teil ergibt ein vollständiges Bild', () => {
  for (const [feld, t] of Object.entries(TEILE))
    for (const id of Object.keys(t.teile)) {
      const svg = bild({ [feld]: id });
      assert.match(svg, /^<svg [\s\S]+<\/svg>$/);
      assert.doesNotMatch(svg, /undefined|NaN|\[object/, `${feld}: ${id}`);
      assert.equal(svg.split('<g').length, svg.split('</g>').length, `${feld}: ${id}`);
    }
});

test('Kopfbedeckungen passen auf jedes Gesicht', () => {
  for (const kopf of Object.keys(TEILE.kopf.teile)) for (const gesicht of Object.keys(TEILE.gesicht.teile)) assert.doesNotMatch(bild({ kopf, gesicht }), /undefined|NaN/, `${kopf} auf ${gesicht}`);
});

test('Jedes Outfit aus den Truhen schaltet etwas frei, jedes Schloss gehört zu einem Outfit', () => {
  const noetig = new Set(Object.values(TEILE).flatMap((t) => Object.values(t.teile).map((x) => x.truhe).filter(Boolean)));
  for (const o of OUTFITS) assert.ok(noetig.has(o.id), o.id);
  for (const id of noetig) assert.ok(outfitVon(id), id);
  assert.equal(teilFrei('kopf', 'helm', {}), false);
  assert.equal(teilFrei('kopf', 'helm', { 'outfit:helm': '2026-12-22' }), true);
  assert.equal(teilFrei('kopf', 'muetze'), true);
});

test('Fremde und kaputte Daten fallen auf den Standard zurück', () => {
  assert.deepEqual(avatarNormal(null), STANDARD);
  assert.deepEqual(avatarNormal({ fell: '"><script>', kopf: 'constructor', koerper: 7, gesicht: 'froh' }), { ...STANDARD, gesicht: 'froh' });
  assert.doesNotMatch(bild({ fell: '"><script>' }), /script/);
});

test('Zufall nimmt nur freigeschaltete Teile', () => {
  for (const z of [0, 0.5, 0.999]) {
    const a = zufallsAvatar({}, () => z);
    for (const [feld, id] of Object.entries(a)) assert.ok(teilFrei(feld, id, {}), `${feld}: ${id}`);
  }
});

test('Designer zeigt gesperrte Teile nur aus dem eigenen Beruf, gesammelte immer', () => {
  assert.equal(teilSichtbar('koerper', 'winken', {}), true);
  assert.equal(teilSichtbar('koerper', 'warnweste', {}), true);
  assert.equal(teilSichtbar('koerper', 'umhang', {}), true);
  assert.equal(teilSichtbar('koerper', 'kamera', {}), false);
  assert.equal(teilSichtbar('koerper', 'kamera', { 'outfit:kamera': '2026-12-31' }), true);
});
