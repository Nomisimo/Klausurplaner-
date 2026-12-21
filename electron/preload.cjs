// Brücke für die App: HTTP zum Planer-Server und Updates, sonst nichts aus Node.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ppDesktop', {
  desktop: true,
  fetch: (url, init = {}) => ipcRenderer.invoke('server-fetch', { url, method: init.method, headers: init.headers, body: init.body, binaer: init.binaer }),
  version: () => ipcRenderer.invoke('app-version'),
  fetchReleases: () => ipcRenderer.invoke('fetch-releases'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  installUpdate: () => ipcRenderer.invoke('install-update'),
  macUpdateLaden: (tag) => ipcRenderer.invoke('mac-update-laden', tag),
  onUpdateStatus: (cb) => {
    const h = (_e, msg) => cb(msg);
    ipcRenderer.on('update-status', h);
    return () => ipcRenderer.removeListener('update-status', h);
  },
});
