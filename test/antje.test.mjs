import test from 'node:test';
import assert from 'node:assert/strict';
import { serie, punkte, spruch, SPRUECHE, POSE } from '../src/antje/sprueche.js';
import { localDay } from '../src/srs.js';

const tag = (minus) => {
  const d = new Date();
  d.setDate(d.getDate() - minus);
  return localDay(d);
};

test('Lerntage am Stück zählen bis heute oder gestern', () => {
  assert.equal(serie({}), 0);
  assert.equal(serie({ [tag(0)]: { n: 3 }, [tag(1)]: { n: 1 }, [tag(3)]: { n: 5 } }), 2);
  assert.equal(serie({ [tag(1)]: { n: 1 }, [tag(2)]: { n: 1 } }), 2);
  assert.equal(serie({ [tag(2)]: { n: 1 } }), 0);
});

test('Punkte und Sprüche', () => {
  assert.equal(punkte({ n: 5, ok: 3 }), 36);
  assert.equal(punkte(undefined), 0);
  for (const k of Object.keys(SPRUECHE)) assert.ok(POSE[k], k);
  assert.equal(spruch('endeGut', { n: 8, m: 10 }, () => 0), 'Feierabend. Das lief richtig gut, 8 von 10 gewusst.');
  assert.equal(spruch('start', { name: '', thema: 'DMX' }, () => 0.3), 'Moin. Leinen los, DMX wartet.');
});
