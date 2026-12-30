// Update-Suche der Android-App: Brücke mit nachgebautem GitHub und nativem HTTP
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { sucheErgebnis, apkVon } from '../src/update.js';

const SEITE = 'https://github.com/Nomisimo/Klausurplaner-/releases';
const apk = (v) => ({ name: `Pruefungsplaner-${v}-android.apk`, browser_download_url: `${SEITE}/download/v${v}/Pruefungsplaner-${v}-android.apk` });

function bruecke({ fetch, nativ }) {
  const window = { Capacitor: { addListener() {}, nativePromise: (plugin, _m, o) => (plugin === 'CapacitorHttp' ? nativ(o) : Promise.resolve({})) } };
  const location = { href: '' };
  // Zeitgrenzen laufen im Test nicht ab
  vm.runInNewContext(readFileSync(new URL('../scripts/android-bruecke.js', import.meta.url), 'utf8'), { window, location, fetch, setTimeout: (f, ms) => (ms ? 0 : setTimeout(f, 0)) });
  return { app: window.ppDesktop, location };
}
const limit = async () => ({ ok: false, status: 403 });
const github = (mitApk) => async ({ url }) => {
  if (url === `${SEITE}/latest`) return { status: 302, headers: { Location: `${SEITE}/tag/v0.19.0` } };
  if (url === apk('0.19.0').browser_download_url && mitApk) return { status: 302, headers: { location: 'https://release-assets.example/x' } };
  return { status: 404, headers: {} };
};
const kopie = (x) => JSON.parse(JSON.stringify(x));

test('Android: antwortet die GitHub-API, zählt ihre Liste', async () => {
  const liste = [{ tag_name: 'v0.19.0', assets: [apk('0.19.0')] }];
  const { app } = bruecke({ fetch: async () => ({ ok: true, json: async () => liste }), nativ: () => assert.fail('unnötig') });
  assert.deepEqual(await app.fetchReleases(), liste);
});

test('Android: Anfragelimit der GitHub-API, die Suche klappt trotzdem', async () => {
  const mit = kopie(await bruecke({ fetch: limit, nativ: github(true) }).app.fetchReleases());
  assert.equal(sucheErgebnis(mit, '0.12.0', true).neu.tag_name, 'v0.19.0');
  assert.equal(apkVon(mit[0]), apk('0.19.0').browser_download_url);
  const ohne = kopie(await bruecke({ fetch: limit, nativ: github(false) }).app.fetchReleases());
  assert.deepEqual([sucheErgebnis(ohne, '0.12.0', true).neu, sucheErgebnis(ohne, '0.12.0', true).ohneApk.tag_name], [null, 'v0.19.0']);
});

test('Android: ganz ohne Netz kommt null', async () => {
  const weg = async () => { throw new Error('offline'); };
  assert.equal(await bruecke({ fetch: weg, nativ: weg }).app.fetchReleases(), null);
});

test('Android: angeboten wird die neueste Version mit APK, geladen genau diese', () => {
  const liste = [{ tag_name: 'v0.20.0', assets: [] }, { tag_name: 'v0.19.0', assets: [apk('0.19.0')] }];
  assert.equal(sucheErgebnis(liste, '0.12.0', true).neu.tag_name, 'v0.19.0');
  assert.deepEqual(sucheErgebnis(liste, '0.20.0', true), { neu: null, ohneApk: null });
  assert.equal(sucheErgebnis(liste, '0.12.0').neu.tag_name, 'v0.20.0', 'PC-App nimmt jede Version');
  const { app, location } = bruecke({ fetch: limit, nativ: github(true) });
  app.installUpdate(apkVon(liste[1]));
  assert.equal(location.href, apk('0.19.0').browser_download_url);
  app.installUpdate(null);
  assert.equal(location.href, SEITE);
});
