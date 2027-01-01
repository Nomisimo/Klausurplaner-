// Zurück-Geste der Android-App: was zuerst zugeht und wann Android selbst übernimmt
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { anmelden, zurueck, beobachte } from '../src/zurueck.js';

test('Zurück schließt zuerst Fenster, dann Runden, zuletzt geht es zum Start', () => {
  const zu = [];
  const weg = {};
  const auf = (name, ebene) => (weg[name] = anmelden(() => (zu.push(name), weg[name]()), ebene));
  auf('fenster', 1);
  auf('zweites Fenster', 1);
  auf('runde', 0); // meldet sich nach dem Fenster an, liegt aber darunter
  auf('start', -1);
  while (zurueck());
  assert.deepEqual(zu, ['zweites Fenster', 'fenster', 'runde', 'start']);
  assert.equal(zurueck(), false);
});

test('Die App erfährt, ob noch etwas offen ist', () => {
  const stand = [];
  beobachte((an) => stand.push(an));
  const weg = anmelden(() => {});
  weg();
  weg(); // doppelt abmelden nimmt niemand anderen mit
  assert.deepEqual(stand, [false, true, false, false]);
});

test('Brücke: Zurück ohne offenes Fenster legt die App in den Hintergrund', () => {
  const rufe = [];
  let taste;
  const window = {
    Capacitor: {
      addListener: (_p, e, fn) => e === 'backButton' && (taste = fn),
      nativePromise: (_p, m, o) => (rufe.push(m + (o && 'enabled' in o ? ':' + o.enabled : '')), Promise.resolve({})),
    },
  };
  vm.runInNewContext(readFileSync(new URL('../scripts/android-bruecke.js', import.meta.url), 'utf8'), { window, location: {}, setTimeout: () => 0 });
  let offen = true;
  window.ppDesktop.zurueck(() => offen);
  taste();
  assert.deepEqual(rufe, []);
  offen = false;
  taste();
  window.ppDesktop.zurueckAn(true);
  window.ppDesktop.zurueckAn(true);
  window.ppDesktop.zurueckAn(false);
  assert.deepEqual(rufe, ['minimizeApp', 'toggleBackButtonHandler:true', 'toggleBackButtonHandler:false']);
});

test('Das Android-Aussehen steht nur in der Android-App', () => {
  const lies = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  assert.ok(lies('scripts/android-web.mjs').includes('src/android.css'));
  assert.ok(!lies('build.mjs').includes('android.css'));
});
