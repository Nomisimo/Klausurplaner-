import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { inflateSync } from 'node:zlib';
import { MOTIVE } from '../src/antje/motive.js';
import { START_MOTIVE, ohneGruppe, startMarkup } from '../src/antje/startbild.js';
import { restzeit } from '../src/start.js';

const entpacke = (id) => inflateSync(Buffer.from(MOTIVE[id], 'base64')).toString('utf8');

test('Startbild: beide Antjes mit Denkblase, die nachdenkliche ohne Glühbirne', () => {
  for (const id of Object.values(START_MOTIVE)) assert.ok(MOTIVE[id], id);
  const html = startMarkup(entpacke);
  assert.equal(html.match(/class="start-blase"/g).length, 2);
  assert.doesNotMatch(html, /gluehbirne"|effekt-glanz|effekt-licht/);
  assert.equal(html.match(/<g[\s>]/g).length, html.match(/<\/g>/g).length);
  assert.doesNotMatch(html, /<script/);
});

test('ohneGruppe entfernt genau die Gruppe mit Inhalt', () => {
  assert.equal(ohneGruppe('<svg><g class="a"><g><path/></g></g><g class="b"></g></svg>', 'a'), '<svg><g class="b"></g></svg>');
  assert.throws(() => ohneGruppe('<svg></svg>', 'a'), /fehlt/);
});

test('Mindestzeit nur beim Öffnen der installierten App', () => {
  assert.equal(restzeit({ installiert: true, neuGeladen: false, seitStart: 300 }), 900);
  assert.equal(restzeit({ installiert: true, neuGeladen: false, seitStart: 5000 }), 0);
  assert.equal(restzeit({ installiert: true, neuGeladen: true, seitStart: 300 }), 0);
  assert.equal(restzeit({ installiert: false, neuGeladen: false, seitStart: 300 }), 0);
});

test('PC-App packt das Startfenster mit ein', () => {
  const p = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  assert.ok(p.build.files.includes('dist/start.html'));
  assert.match(fs.readFileSync('electron/main.cjs', 'utf8'), /'dist', 'start\.html'/);
});
