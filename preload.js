const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("api", {
  getTimes: () => ipcRenderer.invoke("times:get"),
  refresh: () => ipcRenderer.invoke("times:refresh"),
  onUpdate: cb => ipcRenderer.on("times:update", (e, m) => cb(m))
});
