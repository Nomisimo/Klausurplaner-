// Trägt in einer Aufgaben-Datei (Standard-Format) zu jeder Aufgabe passende Lexikon-Einträge ein (Feld „lexikon“).
//   node scripts/lexikon-verlinken.mjs aufgaben.json            → nur Bericht
//   node scripts/lexikon-verlinken.mjs aufgaben.json neu.json   → Datei mit Verweisen schreiben
// Schon vorhandene Verweise bleiben stehen und kommen zuerst.
import fs from 'node:fs';
import { NACHSCHLAGEWERK } from '../src/data/nachschlagewerk.js';
import { eintraegeFuerAufgabe } from '../src/lexikon.js';

const [, , ein, aus] = process.argv;
if (!ein) {
  console.error('Aufruf: node scripts/lexikon-verlinken.mjs <aufgaben.json> [ausgabe.json]');
  process.exit(1);
}
const d = JSON.parse(fs.readFileSync(ein, 'utf8'));
const ids = new Set(NACHSCHLAGEWERK.map((e) => e.id));
const MAX = 3;

// Aufgabe im Datei-Format → Felder, wie die App sie vergleicht
const alsItem = (a, eltern = {}) => ({
  q: a.frage || '',
  a: a.antwort || (Array.isArray(a.felder) ? a.felder.map((f) => f.antwort).join(' ') : ''),
  erkl: a.erklaerung || '',
  kontext: eltern.ausgangslage || '',
  options: a.falsch || [],
  topic: eltern.thema || a.thema,
  lexikon: (a.lexikon || []).filter((id) => ids.has(id)),
});
const verlinke = (a, eltern) => {
  const l = eintraegeFuerAufgabe(NACHSCHLAGEWERK, alsItem(a, eltern), MAX).map((e) => e.id);
  if (l.length) a.lexikon = l;
  return l;
};

const zaehler = new Map();
let n = 0;
let ohne = 0;
for (const a of d.aufgaben || []) {
  const teile = a.typ === 'szenario' && Array.isArray(a.teilaufgaben) ? a.teilaufgaben.map((t) => [t, a]) : [[a, a]];
  for (const [t, e] of teile) {
    const l = verlinke(t, e);
    n++;
    if (!l.length) ohne++;
    for (const id of l) zaehler.set(id, (zaehler.get(id) || 0) + 1);
  }
}
console.log(`${n} Aufgaben, ${n - ohne} mit Lexikon-Verweis, ${ohne} ohne.`);
const nie = NACHSCHLAGEWERK.filter((e) => !zaehler.has(e.id)).map((e) => e.id);
if (nie.length) console.log('Nie verlinkt:', nie.join(', '));
console.log('Am häufigsten:', [...zaehler].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, k]) => `${id} ${k}`).join(', '));
if (aus) {
  fs.writeFileSync(aus, JSON.stringify(d, null, 2) + '\n');
  console.log('Geschrieben:', aus);
}
