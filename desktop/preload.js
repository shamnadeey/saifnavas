// Safe bridge between the page and the updater in main.js.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktopUpdater', {
  version: ipcRenderer.sendSync('upd:version'),
  status: () => ipcRenderer.invoke('upd:status'),
  check: () => ipcRenderer.invoke('upd:check'),
  install: () => ipcRenderer.invoke('upd:install'),
  on: cb => ipcRenderer.on('upd', (_e, p) => cb(p))
});

contextBridge.exposeInMainWorld('desktopDefender', { scan: () => ipcRenderer.invoke('def:scan'), recheck: () => ipcRenderer.invoke('def:recheck') });
