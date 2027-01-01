import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { VORRAT, belohnungText } from '../src/truhen.js';

const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|[★☆☐☑✓✔✕✖▶◀▸▾🖼]/u;
const code = (await readdir(new URL('../src', import.meta.url), { recursive: true })).filter((f) => /\.(jsx?|css|html)$/.test(f));
const lies = (f) => readFile(new URL('../src/' + f, import.meta.url), 'utf8');

test('In der App stehen keine Emojis, dafür gibt es components/Icon.jsx', async () => {
  const funde = [];
  for (const f of code) {
    if (f === 'pdfblatt.js') continue; // ersetzt solche Zeichen fürs PDF
    (await lies(f)).split('\n').forEach((z, i) => EMOJI.test(z) && funde.push(`${f}:${i + 1}`));
  }
  assert.deepEqual(funde, []);
});

test('Jedes benutzte Icon ist gezeichnet', async () => {
  const gezeichnet = new Set([...(await lies('components/Icon.jsx')).matchAll(/^ {2}([a-z]+): [(<]/gm)].map((m) => m[1]));
  const benutzt = [...Object.values(VORRAT), belohnungText({ art: 'xp', menge: 1 }), belohnungText({ art: 'neu' })].map((x) => x.symbol);
  for (const f of code) for (const m of (await lies(f)).matchAll(/<Icon name="([a-z]+)"/g)) benutzt.push(m[1]);
  assert.ok(benutzt.length > 30);
  assert.deepEqual(benutzt.filter((n) => !gezeichnet.has(n)), []);
});
