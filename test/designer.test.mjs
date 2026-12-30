import test from 'node:test';
import assert from 'node:assert/strict';
import { TEILE, STANDARD, avatarMotive, avatarNormal, avatarSvg, teilFrei, zufallsAvatar } from '../src/antje/designer.js';
import { MOTIVE } from '../src/antje/motive.js';
import { ladeMotiv } from '../src/antje/figur.js';
import { OUTFITS, outfitVon } from '../src/data/sammelkarten.js';

const bild = async (a) => avatarSvg(a, Object.fromEntries(await Promise.all(avatarMotive(a).map(async (id) => [id, await ladeMotiv(id, MOTIVE)]))));

test('Jedes Teil ergibt ein vollständiges Bild aus vorhandenen Motiven', async () => {
  for (const [feld, t] of Object.entries(TEILE))
    for (const id of Object.keys(t.teile)) {
      const a = { [feld]: id };
      for (const m of avatarMotive(a)) assert.ok(MOTIVE[m], m);
      const svg = await bild(a);
      assert.match(svg, /^<svg [\s\S]+<\/svg>$/);
      assert.doesNotMatch(svg, /undefined|NaN|\[object/, `${feld}: ${id}`);
      assert.equal(svg.split('class="figur').length - 1, a.kopf && a.kopf !== 'muetze' ? 3 : 2, `${feld}: ${id}`);
      assert.equal(svg.split('<g').length, svg.split('</g>').length, `${feld}: ${id}`);
    }
});

test('Kopfbedeckungen passen auf jedes Gesicht', async () => {
  for (const kopf of Object.keys(TEILE.kopf.teile)) for (const gesicht of Object.keys(TEILE.gesicht.teile)) assert.doesNotMatch(await bild({ kopf, gesicht }), /undefined|NaN/, `${kopf} auf ${gesicht}`);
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
  assert.doesNotMatch(avatarSvg({ fell: '"><script>' }, {}), /script/);
});

test('Zufall nimmt nur freigeschaltete Teile', () => {
  for (const z of [0, 0.5, 0.999]) {
    const a = zufallsAvatar({}, () => z);
    for (const [feld, id] of Object.entries(a)) assert.ok(teilFrei(feld, id, {}), `${feld}: ${id}`);
  }
});
