// Baut src/data/waben.js für das Spiel „Wortwabe“: node scripts/waben-bauen.mjs <wortliste>
// Wortliste: Datei „words“ aus https://github.com/enz/german-wordlist (CC0, Regeln wie beim Scrabble, mit gebeugten Formen).
// Jede Wabe entsteht aus einem einfachen Begriff im Lexikon mit 5 bis 8 verschiedenen Buchstaben. Selbst ausgedacht wird nichts.
import { readFileSync, writeFileSync } from 'node:fs';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { begriffe } from '../src/waben.js';

const MIN = 25; // so viele Wörter muss eine Wabe mindestens haben
const MAX = 130;
const ZIEL = 70;
const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ'];
const maske = (w) => [...w].reduce((m, c) => m | (1 << ABC.indexOf(c)), 0);

const liste = readFileSync(process.argv[2], 'utf8').split('\n').filter((w) => /^[A-Za-zÄÖÜäöü]{4,}$/.test(w)).map((w) => w.toUpperCase());
const fach = begriffe(NACHSCHLAGEWERK);
const alle = [...new Set([...liste, ...fach.keys()])].map((w) => [w, maske(w)]);

const schon = new Set();
const waben = [];
for (const [wort] of fach) {
  const m = maske(wort);
  const buchstaben = [...new Set(wort)];
  if (buchstaben.length < 5 || buchstaben.length > 8 || schon.has(m)) continue;
  const moeglich = alle.filter(([, x]) => (x & ~m) === 0).map(([w]) => w);
  // Mitte: der Buchstabe, mit dem die Zahl der Wörter dem Ziel am nächsten kommt
  const [beste] = buchstaben
    .map((mitte) => ({ mitte, woerter: moeglich.filter((w) => w.includes(mitte)) }))
    .filter((x) => x.woerter.length >= MIN && x.woerter.length <= MAX)
    .sort((a, b) => Math.abs(a.woerter.length - ZIEL) - Math.abs(b.woerter.length - ZIEL));
  if (!beste) continue;
  schon.add(m);
  waben.push([wort, beste.mitte, beste.woerter.sort().join(' ')]);
}
waben.sort((a, b) => (a[0] < b[0] ? -1 : 1));
writeFileSync(
  new URL('../src/data/waben.js', import.meta.url),
  `// Gebaut mit scripts/waben-bauen.mjs, nicht von Hand ändern. Wortliste: github.com/enz/german-wordlist (CC0).\n// [Begriff aus dem Lexikon, Buchstabe in der Mitte, alle gültigen Wörter]\nexport const WABEN = [\n${waben.map((w) => '  ' + JSON.stringify(w)).join(',\n')},\n];\n`,
);
const n = (k) => waben.filter((w) => new Set(w[0]).size === k).length;
console.log(`${waben.length} Waben, mit 5/6/7/8 Buchstaben: ${[5, 6, 7, 8].map(n).join('/')}`);
