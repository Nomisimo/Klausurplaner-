// Bereitet die Web-App für die Android-App (Capacitor) vor: dist/android/index.html.
// Vorher `npm run build`. Die Datei ist dist/pruefungsplaner.html mit der Brücke aus
// scripts/android-bruecke.js davor (window.ppDesktop, Anmeldung über Zitadel, Updates).
// Mit --play entsteht die Fassung für Google Play: ohne Update-Suche auf GitHub.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const play = process.argv.includes('--play');
const version = JSON.parse(await readFile('package.json', 'utf8')).version;
const html = await readFile('dist/pruefungsplaner.html', 'utf8');
const bruecke = (await readFile('scripts/android-bruecke.js', 'utf8')).replaceAll('__VERSION__', version).replaceAll('__PLAY__', play ? 'ja' : 'nein');
// Aussehen nach Material Design, nur in der Android-App. Steht am Ende von <head>, damit es nach den übrigen Regeln gilt.
const stil = await readFile('src/android.css', 'utf8');
if (/<\/script/i.test(bruecke)) throw new Error('android-bruecke.js darf kein </script enthalten');

if (!html.includes('<meta charset="utf-8">')) throw new Error('dist/pruefungsplaner.html: <meta charset="utf-8"> nicht gefunden');
await mkdir('dist/android', { recursive: true });
// Android nimmt die Schrift des Handys, also keine von Google laden
const ohneSchrift = html.replace(/<link [^>]*fonts\.googleapis\.com[^>]*>\n/g, '');
const seite = ohneSchrift
  .replace('<meta charset="utf-8">', (m) => `${m}\n<script>\n${bruecke}</script>`)
  .replace('</head>', (m) => `<style>${stil}</style>\n${m}`);
if (!seite.includes(stil) || /fonts\.googleapis/.test(seite.slice(0, seite.indexOf('<body>')))) throw new Error('dist/pruefungsplaner.html: Kopf sieht anders aus als erwartet');
await writeFile('dist/android/index.html', seite);
console.log(`dist/android/index.html (${version}${play ? ', Google Play' : ''})`);
