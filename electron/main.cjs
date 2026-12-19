// PC-App (Electron): zeigt die gebaute Web-App und spricht über den Hauptprozess mit dem Planer-Server.
// HTTP läuft über net.fetch (wie im Netzwerkplaner): folgt Umleitungen http → https,
// umgeht CORS-Eigenheiten von Reverse-Proxys und liefert echte Fehlermeldungen.
const { app, BrowserWindow, ipcMain, shell, net } = require('electron');
const path = require('node:path');

// Reverse-Proxys bieten oft HTTP/3 an, ohne dass UDP 443 durchkommt.
app.commandLine.appendSwitch('disable-quic');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 380,
    minHeight: 500,
    title: 'Prüfungsplaner',
    backgroundColor: '#14161a',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.cjs') },
  });
  win.loadFile(path.join(__dirname, '..', 'dist', 'pruefungsplaner.html'));
  // Links nach außen im Browser öffnen, nie in der App
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) {
      e.preventDefault();
      if (/^https?:\/\//.test(url)) shell.openExternal(url);
    }
  });
}

ipcMain.handle('server-fetch', async (_e, { url, method, headers, body }) => {
  if (!/^https?:\/\//.test(url || '')) return { status: 0, fehler: 'Ungültige Adresse' };
  try {
    const r = await net.fetch(url, { method: method || 'GET', headers: headers || {}, body: body ?? undefined, redirect: 'follow' });
    return { status: r.status, text: await r.text() };
  } catch (e) {
    return { status: 0, fehler: String((e && e.message) || e) };
  }
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow());
});
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
