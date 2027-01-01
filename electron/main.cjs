// PC-App (Electron): zeigt die gebaute Web-App und spricht über den Hauptprozess mit dem Planer-Server.
// HTTP läuft über net.fetch (wie im Netzwerkplaner): folgt Umleitungen http → https,
// umgeht CORS-Eigenheiten von Reverse-Proxys und liefert echte Fehlermeldungen.
const { app, BrowserWindow, ipcMain, shell, net, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

// Reverse-Proxys bieten oft HTTP/3 an, ohne dass UDP 443 durchkommt.
app.commandLine.appendSwitch('disable-quic');

const RELEASES_URL = 'https://github.com/Nomisimo/Klausurplaner-/releases';
const RELEASES_API = 'https://api.github.com/repos/Nomisimo/Klausurplaner-/releases?per_page=20';
let mainWin = null;

/* ── Startbild ─────────────────────────────────────────────────────────────
   Kleines Fenster ohne Rahmen und Hintergrund, zu sehen ist nur Antje. Das Hauptfenster lädt
   unsichtbar und erscheint, wenn die App sich meldet (start-fertig), spätestens nach START_FRIST. */
const START_MINDESTENS = 1200;
const START_FRIST = 10000;

function mitStartbild(win) {
  let seit = 0;
  let wartet = false;
  const start = new BrowserWindow({
    width: 340,
    height: 330,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    title: 'Prüfungsplaner',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  start.once('ready-to-show', () => {
    if (win.isDestroyed() || win.isVisible()) return;
    seit = Date.now();
    start.show();
  });
  start.loadFile(path.join(__dirname, '..', 'dist', 'start.html'));

  const zeigen = () => !win.isDestroyed() && !win.isVisible() && win.show();
  const fertig = (e) => {
    if (win.isDestroyed() || e.sender !== win.webContents || wartet) return;
    wartet = true;
    setTimeout(zeigen, seit ? Math.max(0, START_MINDESTENS - (Date.now() - seit)) : 0);
  };
  const frist = setTimeout(zeigen, START_FRIST);
  const zu = () => {
    clearTimeout(frist);
    ipcMain.removeListener('start-fertig', fertig);
    if (!start.isDestroyed()) start.destroy();
  };
  ipcMain.on('start-fertig', fertig);
  win.webContents.once('did-fail-load', zeigen);
  win.webContents.once('render-process-gone', zeigen);
  win.once('show', zu); // auch, wenn die Anmeldung oder ein zweiter Start das Fenster früher holt
  win.once('closed', zu);
}

/* ── App-Symbol je Beruf ───────────────────────────────────────────────────
   Gilt für Fenster, Taskleiste und (solange die App läuft) das Mac-Dock. Das Symbol der Programmdatei
   und der Verknüpfung liegt im Installer fest. Gemerkt wird der Beruf für den nächsten Start. */
const SYMBOLE = { vt: path.join(__dirname, 'icons', 'vt.png'), but: path.join(__dirname, 'icons', 'but.png') };
const symbolDatei = () => path.join(app.getPath('userData'), 'symbol.txt');
let symbol = 'vt';
function symbolZeigen(beruf) {
  if (!Object.hasOwn(SYMBOLE, beruf) || beruf === symbol) return false;
  symbol = beruf;
  if (app.dock) app.dock.setIcon(SYMBOLE[beruf]);
  else if (mainWin && !mainWin.isDestroyed()) mainWin.setIcon(SYMBOLE[beruf]);
  return true;
}
function symbolLaden() {
  try {
    symbolZeigen(fs.readFileSync(symbolDatei(), 'utf8').trim());
  } catch (e) {
    /* noch nichts gemerkt */
  }
}
ipcMain.on('app-symbol', (_e, beruf) => {
  if (symbolZeigen(beruf)) fs.writeFile(symbolDatei(), beruf, () => {});
});

// YouTube spielt eingebettete Videos nur ab, wenn die Anfrage eine Herkunft nennt. Eine lokale Datei schickt keine mit.
function videosErlauben() {
  session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube-nocookie.com/embed/*'] }, (d, weiter) => {
    const schon = Object.keys(d.requestHeaders).some((k) => k.toLowerCase() === 'referer');
    weiter({ requestHeaders: schon ? d.requestHeaders : { ...d.requestHeaders, Referer: 'https://dev.pruefungsplaner/' } });
  });
}

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 380,
    minHeight: 500,
    title: 'Prüfungsplaner',
    icon: SYMBOLE[symbol],
    show: false,
    backgroundColor: '#14161a',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.cjs') },
  });
  videosErlauben();
  mitStartbild(mainWin);
  mainWin.loadFile(path.join(__dirname, '..', 'dist', 'pruefungsplaner.html'));
  // Links nach außen im Browser öffnen, nie in der App
  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWin.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) {
      e.preventDefault();
      if (/^https?:\/\//.test(url)) shell.openExternal(url);
    }
  });
  setupAutoUpdater(mainWin);
}

// Laufende Anfragen, die etwas auf dem Server speichern. Beim Beenden wird kurz auf sie gewartet.
const speichert = new Set();
const SPEICHER_FRIST = 5000;

ipcMain.handle('server-fetch', (_e, anfrage) => {
  const lauf = serverFetch(anfrage);
  if ((anfrage.method || 'GET') !== 'GET') {
    speichert.add(lauf);
    lauf.finally(() => speichert.delete(lauf));
  }
  return lauf;
});
async function serverFetch({ url, method, headers, body, binaer }) {
  if (!/^https?:\/\//.test(url || '')) return { status: 0, fehler: 'Ungültige Adresse' };
  try {
    const r = await net.fetch(url, { method: method || 'GET', headers: headers || {}, body: body ?? undefined, redirect: 'follow' });
    if (binaer) return { status: r.status, typ: r.headers.get('content-type') || '', bytes: await r.arrayBuffer() };
    return { status: r.status, text: await r.text() };
  } catch (e) {
    return { status: 0, fehler: String((e && e.message) || e) };
  }
}

ipcMain.handle('app-version', () => (app.isPackaged ? app.getVersion() : 'dev'));

// Neueste Releases von GitHub (für den Update-Hinweis). Ohne Netz: null.
ipcMain.handle('fetch-releases', async () => {
  try {
    const r = await net.fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Pruefungsplaner' } });
    if (!r.ok) return null;
    const list = await r.json();
    return Array.isArray(list) ? list.map((x) => ({ tag_name: x.tag_name, name: x.name, html_url: x.html_url, prerelease: x.prerelease, draft: x.draft, published_at: x.published_at })) : null;
  } catch (e) {
    return null;
  }
});

/* ── Updates wie in Netzwerkplaner und Stromplaner ─────────────────────────
   Windows: electron-updater lädt die neue Version im Hintergrund und installiert
   sie nach Bestätigung. macOS: die App ist nicht mit Apple-Developer-ID signiert,
   dort das passende DMG laden und öffnen; die App nach „Programme“ ziehen. */
const MANUAL_UPDATE = process.platform === 'darwin';
let updaterAktiv = false;
let updateReady = false;
function setupAutoUpdater(win) {
  if (MANUAL_UPDATE || !app.isPackaged) return;
  let autoUpdater;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch (e) {
    console.error('electron-updater fehlt:', e && e.message);
    return;
  }
  updaterAktiv = true;
  const send = (type, payload) => !win.isDestroyed() && win.webContents.send('update-status', { type, ...payload });
  autoUpdater.allowPrerelease = app.getVersion().includes('-'); // Betas bekommen auch Betas
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-not-available', () => send('up-to-date'));
  autoUpdater.on('error', (err) => send('error', { message: (err && err.message) || String(err) }));
  autoUpdater.on('download-progress', (p) => send('downloading', { percent: Math.round(p.percent) }));
  autoUpdater.on('update-available', (info) => send('available', { version: info.version }));
  let sofort = false; // „Installieren“ gedrückt, bevor der Download fertig war
  autoUpdater.on('update-downloaded', (info) => {
    updateReady = true;
    send('downloaded', { version: info.version });
    if (sofort) setTimeout(() => autoUpdater.quitAndInstall(false, true), 800);
  });
  ipcMain.removeHandler('check-for-updates');
  ipcMain.handle('check-for-updates', () => {
    if (updateReady) send('downloaded');
    else autoUpdater.checkForUpdates().catch((err) => send('error', { message: (err && err.message) || String(err) }));
    return { auto: true };
  });
  ipcMain.removeHandler('install-update');
  ipcMain.handle('install-update', () => {
    if (updateReady) {
      autoUpdater.quitAndInstall(false, true);
      return { ok: true };
    }
    sofort = true;
    send('installing-after-download');
    autoUpdater.checkForUpdates().catch((err) => {
      sofort = false;
      send('error', { message: (err && err.message) || String(err) });
    });
    return { ok: true };
  });
  setTimeout(() => autoUpdater.checkForUpdates().catch(() => {}), 4000);
}
ipcMain.handle('check-for-updates', () => ({ auto: updaterAktiv, mac: MANUAL_UPDATE && app.isPackaged }));
ipcMain.handle('install-update', () => {
  shell.openExternal(RELEASES_URL);
  return { ok: true };
});

let macDownload = null;
ipcMain.handle('mac-update-laden', (_e, tag) => {
  if (!MANUAL_UPDATE || !mainWin || macDownload) return { ok: false };
  if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/.test(tag || '')) return { ok: false };
  const datei = `Pruefungsplaner-${tag}-mac-${process.arch === 'arm64' ? 'arm64' : 'x64'}.dmg`;
  const url = `${RELEASES_URL}/download/v${tag}/${datei}`;
  const send = (type, payload) => mainWin && !mainWin.isDestroyed() && mainWin.webContents.send('update-status', { type, ...payload });
  macDownload = { url, ziel: path.join(app.getPath('downloads'), datei) };
  const ses = mainWin.webContents.session;
  const h = (_ev, item) => {
    if (!macDownload || item.getURLChain()[0] !== macDownload.url) return;
    ses.removeListener('will-download', h);
    item.setSavePath(macDownload.ziel);
    item.on('updated', () => {
      const t = item.getTotalBytes();
      if (t) send('downloading', { percent: Math.round((item.getReceivedBytes() / t) * 100) });
    });
    item.once('done', async (_e2, state) => {
      const ziel = macDownload.ziel;
      macDownload = null;
      if (state !== 'completed') return send('error', { message: `Download ${state}` });
      const err = await shell.openPath(ziel);
      if (err) return send('error', { message: err });
      send('mac-dmg-offen', { version: tag });
    });
  };
  ses.on('will-download', h);
  send('downloading', { percent: 0 });
  mainWin.webContents.downloadURL(url);
  return { ok: true };
});

/* ── Anmeldung über Zitadel (wenn der Server sie anbietet) ──────────────────
   Wie in der Android-App, der Planer-Server bleibt unverändert:
   1. Die App merkt sich ein Zufalls-Geheimnis und öffnet <server>/lernen/anmelden?app=<SHA-256 davon>
      im normalen Browser.
   2. Nach der Anmeldung springt der Browser zurück: dev.pruefungsplaner://anmeldung?code=…
      Windows und Linux starten dafür die App ein zweites Mal (→ second-instance), macOS meldet open-url.
   3. Die App tauscht Code + Geheimnis bei POST <server>/lernen/app-token gegen ihr Token. */
const SCHEMA = 'dev.pruefungsplaner';
const ersteInstanz = app.requestSingleInstanceLock();
if (!ersteInstanz) app.quit();
if (process.defaultApp && process.argv.length >= 2) app.setAsDefaultProtocolClient(SCHEMA, process.execPath, [path.resolve(process.argv[1])]);
else app.setAsDefaultProtocolClient(SCHEMA);

const basis = (u) => {
  let s = String(u || '').trim().replace(/\/+$/, '').replace(/\/lernen$/, '');
  if (s && !/^https?:\/\//i.test(s)) s = 'https://' + s;
  return s;
};
let offen = null; // { server, geheim, zeit } der laufenden Anmeldung, nur im Speicher
const erledigt = new Set();

function anFenster(nachricht) {
  if (!mainWin || mainWin.isDestroyed()) return;
  if (mainWin.isMinimized()) mainWin.restore();
  mainWin.show();
  mainWin.focus();
  const senden = () => mainWin.webContents.send('zitadel-fertig', nachricht);
  if (mainWin.webContents.isLoading()) mainWin.webContents.once('did-finish-load', senden);
  else senden();
}

async function ruecksprung(url) {
  const m = /^dev\.pruefungsplaner:\/\/anmeldung\/?\?(?:.*&)?code=([\w-]+)/.exec(String(url || ''));
  if (!m || erledigt.has(m[1])) return;
  erledigt.add(m[1]);
  const o = offen;
  offen = null;
  if (!o || Date.now() - o.zeit > 30 * 60 * 1000) return anFenster({ fehler: 'Die Anmeldung ist abgelaufen. Bitte nochmal auf den Knopf klicken.' });
  try {
    const r = await net.fetch(o.server + '/lernen/app-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: m[1], geheim: o.geheim }),
      signal: AbortSignal.timeout(20000),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.token) throw new Error(d.error || `Fehler ${r.status}`);
    anFenster({ server: o.server, token: d.token });
  } catch (e) {
    anFenster({ fehler: `Anmeldung fehlgeschlagen: ${(e && e.message) || e}` });
  }
}
const urlAus = (argv) => (argv || []).find((a) => typeof a === 'string' && a.startsWith(SCHEMA + '://'));
app.on('second-instance', (_e, argv) => {
  const u = urlAus(argv);
  if (u) ruecksprung(u);
  else if (BrowserWindow.getAllWindows().length === 0) createWindow(); // Fenster schon zu, App speichert noch
  else anFenster(null);
});
app.on('open-url', (e, url) => {
  e.preventDefault();
  if (app.isReady()) ruecksprung(url);
  else app.whenReady().then(() => ruecksprung(url));
});

// Bietet der Server die Anmeldung über Zitadel an? → Text für den Knopf oder null
ipcMain.handle('zitadel-info', async (_e, url) => {
  const s = basis(url);
  if (!/^https?:\/\/[^/\s]+/.test(s)) return null;
  try {
    const r = await net.fetch(s + '/lernen/app-info', { signal: AbortSignal.timeout(8000) });
    const d = r.ok ? await r.json() : null;
    return d && d.zitadel ? String(d.knopf || 'Mit Zitadel anmelden') : null;
  } catch (e) {
    return null;
  }
});
// Öffnet die Zitadel-Anmeldung im Browser; zurück geht es über ruecksprung()
ipcMain.handle('zitadel-anmelden', async (_e, url) => {
  const s = basis(url);
  if (!/^https?:\/\/[^/\s]+/.test(s)) throw new Error('Ungültige Adresse');
  const geheim = crypto.randomBytes(32).toString('base64url');
  offen = { server: s, geheim, zeit: Date.now() };
  await shell.openExternal(`${s}/lernen/anmelden?app=${crypto.createHash('sha256').update(geheim).digest('base64url')}`);
  return { ok: true };
});

app.whenReady().then(() => {
  if (!ersteInstanz) return;
  symbolLaden();
  createWindow();
  // Kalt gestartet über den Rücksprung (Windows, Linux): Anmeldung ist dann ohnehin verloren
  const u = urlAus(process.argv);
  if (u) ruecksprung(u);
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});
// Fenster zu heißt App beendet, auch am Mac. Im Hintergrund läuft nichts, was die App offen halten müsste.
app.on('window-all-closed', async () => {
  if (speichert.size) await Promise.race([Promise.allSettled([...speichert]), new Promise((ok) => setTimeout(ok, SPEICHER_FRIST))]);
  if (BrowserWindow.getAllWindows().length === 0) app.quit(); // inzwischen wieder geöffnet? Dann weiterlaufen
});
