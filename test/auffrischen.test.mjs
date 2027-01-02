import test from 'node:test';
import assert from 'node:assert/strict';
import { auffrischen } from '../src/auffrischen.js';

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const umgebung = () => {
  const dok = new EventTarget();
  dok.visibilityState = 'visible';
  return { dok, fenster: new EventTarget() };
};

test('Auffrischen: sofort, dann im Takt, auch nach einem Fehler, bis zum Abmelden', async () => {
  let n = 0;
  const stopp = auffrischen(async () => { if (++n === 2) throw new Error('kein Netz'); }, 10, umgebung());
  assert.equal(n, 1);
  await warte(100);
  assert.ok(n >= 3, `nur ${n} Abrufe`);
  stopp();
  const bis = n;
  await warte(40);
  assert.equal(n, bis);
});

test('Auffrischen: ruht im Hintergrund, holt beim Zurückkommen und mit neuem Netz sofort', async () => {
  const u = umgebung();
  let n = 0;
  const stopp = auffrischen(async () => { n++; }, 20, u);
  u.dok.visibilityState = 'hidden';
  await warte(60);
  assert.equal(n, 1);
  u.dok.visibilityState = 'visible';
  u.dok.dispatchEvent(new Event('visibilitychange'));
  assert.equal(n, 2);
  await warte(0);
  u.fenster.dispatchEvent(new Event('online'));
  assert.equal(n, 3);
  stopp();
});

test('Auffrischen: nie zwei Abrufe zugleich', async () => {
  const u = umgebung();
  let n = 0;
  const stopp = auffrischen(() => { n++; return new Promise(() => {}); }, 5, u);
  u.dok.dispatchEvent(new Event('visibilitychange'));
  await warte(30);
  assert.equal(n, 1);
  stopp();
});
