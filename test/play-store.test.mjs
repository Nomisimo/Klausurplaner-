// Fassung für Google Play: keine eigenen Updates, Neuigkeiten höchstens 500 Zeichen
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { neuigkeiten } from '../scripts/play-neuigkeiten.mjs';

function bruecke(play) {
  const window = {};
  const location = { href: '' };
  const quelle = readFileSync(new URL('../scripts/android-bruecke.js', import.meta.url), 'utf8').replaceAll('__PLAY__', play);
  vm.runInNewContext(quelle, { window, location, fetch: () => assert.fail('keine Anfrage an GitHub'), setTimeout: () => 0 });
  return { app: window.ppDesktop, location };
}

test('Google Play: App sucht und lädt keine Updates von GitHub', async () => {
  const { app, location } = bruecke('ja');
  assert.equal(app.play, true);
  assert.equal((await app.fetchReleases()).length, 0);
  app.installUpdate('https://example.org/x-android.apk');
  assert.equal(location.href, '');
  assert.equal(bruecke('nein').app.play, false);
});

test('Neuigkeiten: ganze Punkte, höchstens 500 Zeichen', () => {
  const log = (...p) => `# Changelog\n\n## [1.2.0]\n\n${p.map((x) => `- ${x}`).join('\n')}\n\n## [1.1.0]\n\n- Alt\n`;
  assert.equal(neuigkeiten(log('Eins', 'Zwei'), '1.2.0'), '- Eins\n- Zwei');
  assert.equal(neuigkeiten(log('Eins', 'x'.repeat(600)), '1.2.0'), '- Eins\n- Und mehr');
  const lang = neuigkeiten(log('x'.repeat(600)), '1.2.0');
  assert.ok(lang.length <= 500 && lang.endsWith('…'));
  for (const n of [240, 244, 245, 246, 247, 250]) assert.ok(neuigkeiten(log('a'.repeat(n), 'b'.repeat(n), 'c'), '1.2.0').length <= 500);
  assert.ok(neuigkeiten(log('Eins'), '9.9.9').length > 0);
});

test('Google Play: nur https, die übrigen Fassungen dürfen auch http (Server im Heimnetz)', async () => {
  const { nurHttps } = await import('../src/server-api.js');
  assert.ok(nurHttps('http://192.168.1.10:3001', { play: true }));
  assert.ok(!nurHttps('https://planer.example.de', { play: true }));
  assert.ok(!nurHttps('http://192.168.1.10:3001', { play: false }) && !nurHttps('http://192.168.1.10:3001', null));
  assert.equal(await bruecke('ja').app.zitadelInfo('http://192.168.1.10:3001'), null);
  const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
  assert.match(lies('android/app/src/play/res/xml/network_security_config.xml'), /cleartextTrafficPermitted="false"/);
  for (const w of ['ci', 'play-store']) assert.match(lies(`.github/workflows/${w}.yml`), /bundleRelease -Pplay/);
  assert.match(lies('android/app/src/main/AndroidManifest.xml'), /allowBackup="false"/);
});
