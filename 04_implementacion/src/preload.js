const { contextBridge, ipcRenderer } = require('electron');

// D-03: única puerta entre la interfaz y el disco.
contextBridge.exposeInMainWorld('disk', {
  info: () => ipcRenderer.invoke('info'),
  chooseRoot: () => ipcRenderer.invoke('chooseRoot'),
  list: (includeRev) => ipcRenderer.invoke('list', includeRev),
  read: (file) => ipcRenderer.invoke('read', file),
  resolveLink: (from, target) => ipcRenderer.invoke('resolveLink', from, target),
});
