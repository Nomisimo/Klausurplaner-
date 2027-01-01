// Brücke für die App: HTTP zum Planer-Server und Updates, sonst nichts aus Node.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ppDesktop', {
  desktop: true,
  startFertig: () => ipcRenderer.send('start-fertig'), // App ist geladen: Startfenster zu, Hauptfenster zeigen
  symbol: (beruf) => ipcRenderer.send('app-symbol', beruf), // App-Symbol zum Beruf
  fetch: (url, init = {}) => ipcRenderer.invoke('server-fetch', { url, method: init.method, headers: init.headers, body: init.body, binaer: init.binaer }),
  version: () => ipcRenderer.invoke('app-version'),
  fetchReleases: () => ipcRenderer.invoke('fetch-releases'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  installUpdate: () => ipcRenderer.invoke('install-update'),
  macUpdateLaden: (tag) => ipcRenderer.invoke('mac-update-laden', tag),
  zitadelInfo: (url) => ipcRenderer.invoke('zitadel-info', url),
  zitadelAnmelden: (url) => ipcRenderer.invoke('zitadel-anmelden', url),
  onUpdateStatus: (cb) => {
    const h = (_e, msg) => cb(msg);
    ipcRenderer.on('update-status', h);
    return () => ipcRenderer.removeListener('update-status', h);
  },
});

// Rücksprung aus der Zitadel-Anmeldung: Token übernehmen und die App neu laden (wie in der Android-App)
ipcRenderer.on('zitadel-fertig', (_e, d) => {
  if (!d) return;
  if (d.fehler) return alert(d.fehler);
  localStorage.setItem('pruefungsplaner:server', d.server);
  localStorage.setItem('pruefungsplaner:token', d.token);
  localStorage.removeItem('pruefungsplaner:ohne-server');
  location.reload();
});
