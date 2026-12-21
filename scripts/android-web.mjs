// Bereitet die Web-App für die Android-App (Capacitor) vor: dist/android/index.html.
// Vorher `npm run build`. Die Datei ist dist/pruefungsplaner.html mit einer kleinen Brücke
// (window.ppDesktop) davor. Damit verhält sich die App wie die PC-App: Server-Adresse beim
// ersten Anmelden, Hinweis auf neue Versionen. HTTP geht direkt per fetch (der Planer-Server
// erlaubt CORS), Links nach außen öffnet Android im Browser.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const version = JSON.parse(await readFile('package.json', 'utf8')).version;
const html = await readFile('dist/pruefungsplaner.html', 'utf8');

const bruecke = `<script>
window.ppDesktop = {
  desktop: true,
  android: true,
  version: () => Promise.resolve(${JSON.stringify(version)}),
  fetchReleases: () =>
    fetch('https://api.github.com/repos/Nomisimo/Klausurplaner-/releases?per_page=20', { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((l) => { window.__ppReleases = l; return l; })
      .catch(() => null),
  checkForUpdates: () => Promise.resolve({ auto: false, mac: false }),
  // Lädt die APK der neuesten Version im Browser (danach antippen und installieren), sonst die Release-Seite.
  installUpdate: () => {
    const l = (window.__ppReleases || []).filter((r) => !r.draft && !r.prerelease);
    const a = l.length && (l[0].assets || []).find((x) => /android\\.apk$/i.test(x.name));
    location.href = a ? a.browser_download_url : 'https://github.com/Nomisimo/Klausurplaner-/releases';
  },
  onUpdateStatus: () => () => {},
};
</script>`;

if (!html.includes('<meta charset="utf-8">')) throw new Error('dist/pruefungsplaner.html: <meta charset="utf-8"> nicht gefunden');
await mkdir('dist/android', { recursive: true });
await writeFile('dist/android/index.html', html.replace('<meta charset="utf-8">', (m) => m + '\n' + bruecke));
console.log(`dist/android/index.html (${version})`);
