const { contextBridge, ipcRenderer } = require('electron');

// D-03: única puerta entre la interfaz y el disco.
contextBridge.exposeInMainWorld('disk', {
  info: () => ipcRenderer.invoke('info'),
  chooseRoot: () => ipcRenderer.invoke('chooseRoot'),
  list: (includeSub) => ipcRenderer.invoke('list', includeSub),
  read: (file) => ipcRenderer.invoke('read', file),
  resolveLink: (name) => ipcRenderer.invoke('resolveLink', name),
});
