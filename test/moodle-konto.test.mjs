import test from 'node:test';
import assert from 'node:assert/strict';
import { istDatei, dateiName, dateiArt, istVideoDatei, videoTyp, unverschluesselt } from '../src/moodle-konto.js';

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

test('Videodateien aus Moodle: nur, was Browser abspielen', () => {
  const url = (name) => 'https://m.example/pluginfile.php/12/mod_page/content/3/' + name;
  assert.ok(istVideoDatei(url('Kamerabewegungen%20im%20Film.mp4')));
  assert.ok(istVideoDatei(url('IMG_1280.MOV?forcedownload=1')));
  assert.ok(!istVideoDatei(url('Anna%20und%20Tim.mpeg')));
  assert.ok(!istVideoDatei('https://woanders.example/film.mp4'));
  assert.equal(dateiArt('film.mp4', 'application/octet-stream'), 'video');
  assert.equal(dateiArt('film', 'video/webm'), 'video');
  assert.equal(dateiArt('Anna und Tim.mpeg', 'video/mpeg'), 'andere');
  assert.equal(videoTyp('IMG_1280.MOV', 'video/quicktime'), 'video/mp4');
  assert.equal(videoTyp('a.webm', 'application/octet-stream'), 'video/webm');
});

test('Warnung vor dem Moodle-Passwort nur bei Servern ohne https', () => {
  assert.ok(unverschluesselt('http://192.168.1.5:3001'));
  assert.ok(unverschluesselt('http://localhost.boese.example'));
  assert.ok(!unverschluesselt('http://localhost:3001'));
  assert.ok(!unverschluesselt('https://planer.example'));
});
