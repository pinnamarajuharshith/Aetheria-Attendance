const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  verifyLicense: (data) => ipcRenderer.invoke('verify-license', data),
  launchDashboard: () => ipcRenderer.invoke('launch-dashboard'),
  windowControl: (action) => ipcRenderer.invoke('window-control', action)
});
