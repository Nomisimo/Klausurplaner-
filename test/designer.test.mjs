import test from 'node:test';
import assert from 'node:assert/strict';
import { TEILE, STANDARD, avatarNormal, avatarSvg, teilFrei, zufallsAvatar } from '../src/antje/designer.js';
import { OUTFITS, outfitVon } from '../src/data/sammelkarten.js';

test('Jedes Teil lässt sich zeichnen, ohne undefined im Bild', () => {
  for (const [feld, t] of Object.entries(TEILE))
    for (const id of Object.keys(t.teile)) {
      const svg = avatarSvg({ [feld]: id });
      assert.match(svg, /^<svg [\s\S]+<\/svg>$/);
      assert.doesNotMatch(svg, /undefined|NaN|\[object/, `${feld}: ${id}`);
    }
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
  assert.deepEqual(avatarNormal({ fell: '"><script>', kopf: 'constructor', augen: 7, mund: 'zunge' }), { ...STANDARD, mund: 'zunge' });
  assert.doesNotMatch(avatarSvg({ fell: '"><script>' }), /script/);
});

test('Zufall nimmt nur freigeschaltete Teile', () => {
  for (const z of [0, 0.5, 0.999]) {
    const a = zufallsAvatar({}, () => z);
    for (const [feld, id] of Object.entries(a)) assert.ok(teilFrei(feld, id, {}), `${feld}: ${id}`);
  }
});
