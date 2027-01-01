// App-Symbol je Beruf: Kopf-Skript, Merken und die Android-Einträge
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { symbolSetzen, neuLadenFuerSymbol } from '../src/symbol.js';

const BILDER = { but: { icon: 'fav-but', 'apple-touch-icon': 'touch-but' } };
function seite(gemerkt) {
  const href = { icon: 'fav', 'apple-touch-icon': 'touch', manifest: '/m' };
  const speicher = new Map(gemerkt ? [['pruefungsplaner:symbol', gemerkt]] : []);
  const w = { localStorage: { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, v) } };
  const document = { querySelector: (q) => { const rel = /rel="(.+)"/.exec(q)[1]; return { getAttribute: () => href[rel], setAttribute: (_a, v) => (href[rel] = v) }; } };
  const kopf = fs.readFileSync('src/symbol-kopf.js', 'utf8').replace("'/*SYMBOLE*/'", JSON.stringify(BILDER));
  vm.runInNewContext(kopf, { window: w, document, localStorage: w.localStorage });
  return { w, href, speicher };
}
const NORMAL = { icon: 'fav', 'apple-touch-icon': 'touch', manifest: '/m' };
const BUT = { icon: 'fav-but', 'apple-touch-icon': 'touch-but', manifest: '/m?beruf=but' };

test('Symbol folgt dem Beruf, auch zurück, und gilt beim nächsten Laden sofort', () => {
  const s = seite();
  assert.deepEqual(s.href, NORMAL);
  symbolSetzen('but', s.w);
  assert.deepEqual(s.href, BUT);
  assert.deepEqual(seite(s.speicher.get('pruefungsplaner:symbol')).href, BUT);
  symbolSetzen('vt', s.w);
  assert.deepEqual(s.href, NORMAL);
  assert.deepEqual(seite('vt').href, NORMAL);
});

test('PC- und Android-App bekommen den Beruf', () => {
  const { w } = seite();
  const an = [];
  w.ppDesktop = { symbol: (b) => an.push(b) };
  symbolSetzen('but', w);
  assert.deepEqual(an, ['but']);
});

test('Neu laden nur, wenn die Seite mit einem anderen Symbol kam und alles gespeichert ist', async () => {
  const speicher = new Map([['pruefungsplaner:installieren', '1']]);
  globalThis.sessionStorage = { getItem: (k) => speicher.get(k) ?? null };
  const lauf = async (geladen, offenBis = 0) => {
    let n = 0;
    let neu = 0;
    const store = { pending: new Map(), pendingSettings: true, flush: async () => (store.pendingSettings = n++ < offenBis) };
    const w = { ppSymbol: Object.assign(() => {}, { geladen }), location: { reload: () => neu++ } };
    await neuLadenFuerSymbol(store, 'but', w);
    return neu;
  };
  try {
    assert.equal(await lauf('but'), 0);
    assert.equal(await lauf(null), 1);
    assert.equal(await lauf('vt', 1), 1);
    assert.equal(await lauf('vt', 99), 0, 'ohne Netz stehen bleiben');
    speicher.clear();
    assert.equal(await lauf('vt'), 0, 'schon weitergetippt');
  } finally {
    delete globalThis.sessionStorage;
  }
});

test('Android: .MainActivity bleibt der Starteintrag, damit das Symbol beim Update nicht verschwindet', () => {
  const m = fs.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8');
  const alias = [...m.matchAll(/<activity-alias[\s\S]*?<\/activity-alias>/g)].map((x) => x[0]);
  assert.equal(alias.length, 2);
  assert.match(alias[0], /name="\.MainActivity"[\s\S]*enabled="true"[\s\S]*LAUNCHER/);
  assert.match(alias[1], /name="\.SymbolBut"[\s\S]*enabled="false"[\s\S]*ic_launcher_but"[\s\S]*LAUNCHER/);
  assert.equal(m.match(/category\.LAUNCHER/g).length, 2);
});
