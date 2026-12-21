// PC-App (Electron): zeigt die gebaute Web-App und spricht über den Hauptprozess mit dem Planer-Server.
// HTTP läuft über net.fetch (wie im Netzwerkplaner): folgt Umleitungen http → https,
// umgeht CORS-Eigenheiten von Reverse-Proxys und liefert echte Fehlermeldungen.
const { app, BrowserWindow, ipcMain, shell, net } = require('electron');
const path = require('node:path');

// Reverse-Proxys bieten oft HTTP/3 an, ohne dass UDP 443 durchkommt.
app.commandLine.appendSwitch('disable-quic');

const RELEASES_URL = 'https://github.com/Nomisimo/Klausurplaner-/releases';
const RELEASES_API = 'https://api.github.com/repos/Nomisimo/Klausurplaner-/releases?per_page=20';
let mainWin = null;

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 380,
    minHeight: 500,
    title: 'Prüfungsplaner',
    backgroundColor: '#14161a',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.cjs') },
  });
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

ipcMain.handle('server-fetch', async (_e, { url, method, headers, body, binaer }) => {
  if (!/^https?:\/\//.test(url || '')) return { status: 0, fehler: 'Ungültige Adresse' };
  try {
    const r = await net.fetch(url, { method: method || 'GET', headers: headers || {}, body: body ?? undefined, redirect: 'follow' });
    if (binaer) return { status: r.status, typ: r.headers.get('content-type') || '', bytes: await r.arrayBuffer() };
    return { status: r.status, text: await r.text() };
  } catch (e) {
    return { status: 0, fehler: String((e && e.message) || e) };
  }
});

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

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
