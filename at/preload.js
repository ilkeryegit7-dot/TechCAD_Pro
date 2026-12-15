const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('__appVersion', null);

contextBridge.exposeInMainWorld('__updateCheck', {
  getVersion: () => ipcRenderer.invoke('get-version'),
  checkForUpdate: () => ipcRenderer.invoke('check-for-update'),
  downloadAndInstall: (url) => ipcRenderer.invoke('download-and-install', url)
});
