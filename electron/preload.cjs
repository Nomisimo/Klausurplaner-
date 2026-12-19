// Brücke für die App: nur HTTP zum Planer-Server, sonst nichts aus Node.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ppDesktop', {
  desktop: true,
  fetch: (url, init = {}) => ipcRenderer.invoke('server-fetch', { url, method: init.method, headers: init.headers, body: init.body }),
});
