import test from 'node:test';
import assert from 'node:assert/strict';
import { motivFuer, motivListe, ladeMotiv } from '../src/antje/figur.js';
import { MOTIVE, ANTJE_CSS } from '../src/antje/motive.js';
import POSEN from '../src/antje/posen.js';

test('jede Pose zeigt auf vorhandene Motive', () => {
  const alle = [];
  const sammle = (v) => (Array.isArray(v) ? alle.push(...v) : Object.values(v).forEach(sammle));
  sammle(POSEN);
  for (const id of alle) assert.ok(MOTIVE[id], id);
});

test('Anlass, Pose und Fallback', () => {
  assert.equal(motivFuer('richtig', { abwechseln: false }), POSEN.richtig[0]);
  assert.equal(motivFuer('gibtsnicht', { abwechseln: false }), POSEN.neutral[0]);
  assert.deepEqual(motivListe('thema.licht'), POSEN.thema.licht);
  // Abwechslung bleibt in der Liste
  for (const r of [0, 0.49, 0.5, 0.75, 0.999]) assert.ok(motivListe('falsch').includes(motivFuer('falsch', { zufall: () => r })));
});

test('SVGs sind sicher und nutzen die eigene Wurzelklasse', async () => {
  for (const id of Object.keys(MOTIVE)) {
    const s = await ladeMotiv(id, MOTIVE);
    assert.match(s, /^<svg[^>]*class="antje-svg"/, id);
    assert.doesNotMatch(s, /<script|<foreignObject|<image|\son[a-z]+=|<style/i, id);
  }
  assert.doesNotMatch(ANTJE_CSS, /\.antje(?![-\w])/);
  assert.match(ANTJE_CSS, /prefers-reduced-motion/);
});
