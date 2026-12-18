const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  saveParts: files => ipcRenderer.invoke('save-parts', files)
});
