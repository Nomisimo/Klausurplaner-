import test from 'node:test';
import assert from 'node:assert/strict';
import { istDatei, dateiName, dateiArt, unverschluesselt } from '../src/moodle-konto.js';

test('Moodle-Dateien: was sich in der App öffnen lässt', () => {
  assert.ok(istDatei('https://m.example/pluginfile.php/12/mod_resource/content/3/AB%201.pdf'));
  assert.ok(!istDatei('https://m.example/mod/assign/view.php?id=5'));
  assert.ok(!istDatei(undefined));
  assert.equal(dateiName('https://m.example/pluginfile.php/12/mod_resource/content/3/AB%201%3A%20Licht.pdf?forcedownload=1'), 'AB 1- Licht.pdf');
  assert.equal(dateiArt('AB.pdf', 'application/octet-stream'), 'pdf');
  assert.equal(dateiArt('foto.JPG', ''), 'bild');
  assert.equal(dateiArt('AB.docx', 'application/msword'), 'andere');
  // SVG und HTML könnten Skripte enthalten und werden nie in der App gezeigt
  assert.equal(dateiArt('x.svg', 'image/svg+xml'), 'andere');
  assert.equal(dateiArt('x.html', 'text/html'), 'andere');
});

test('Warnung vor dem Moodle-Passwort nur bei Servern ohne https', () => {
  assert.ok(unverschluesselt('http://192.168.1.5:3001'));
  assert.ok(unverschluesselt('http://localhost.boese.example'));
  assert.ok(!unverschluesselt('http://localhost:3001'));
  assert.ok(!unverschluesselt('https://planer.example'));
});
