// Bereitet die Web-App für die Android-App (Capacitor) vor: dist/android/index.html.
// Vorher `npm run build`. Die Datei ist dist/pruefungsplaner.html mit der Brücke aus
// scripts/android-bruecke.js davor (window.ppDesktop, Anmeldung über Zitadel, Updates).
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const version = JSON.parse(await readFile('package.json', 'utf8')).version;
const html = await readFile('dist/pruefungsplaner.html', 'utf8');
const bruecke = (await readFile('scripts/android-bruecke.js', 'utf8')).replaceAll('__VERSION__', version);
// Nur in der App: nichts darf waagrecht rutschen oder am Rand nachfedern (die Tab-Leiste würde mitwandern)
const stil = 'html, body { overscroll-behavior: none; } html { overflow-x: clip; }';
if (/<\/script/i.test(bruecke)) throw new Error('android-bruecke.js darf kein </script enthalten');

if (!html.includes('<meta charset="utf-8">')) throw new Error('dist/pruefungsplaner.html: <meta charset="utf-8"> nicht gefunden');
await mkdir('dist/android', { recursive: true });
await writeFile('dist/android/index.html', html.replace('<meta charset="utf-8">', (m) => `${m}\n<script>\n${bruecke}</script>\n<style>${stil}</style>`));
console.log(`dist/android/index.html (${version})`);
