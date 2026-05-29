const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pomodoro', {
  notify: (title, body) => ipcRenderer.invoke('notify', { title, body })
});
