const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // File system operations
  readDirectory: (dirPath) => ipcRenderer.invoke('read-directory', dirPath),
  getFileStats: (filePath) => ipcRenderer.invoke('get-file-stats', filePath),
  renameItem: (oldPath, newPath) => ipcRenderer.invoke('rename-item', oldPath, newPath),
  moveToTrash: (itemPath) => ipcRenderer.invoke('move-to-trash', itemPath),
  copyItem: (sourcePath, destPath) => ipcRenderer.invoke('copy-item', sourcePath, destPath),
  moveItem: (sourcePath, destPath) => ipcRenderer.invoke('move-item', sourcePath, destPath),
  deletePermanently: (itemPath) => ipcRenderer.invoke('delete-permanently', itemPath),
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  getHomeDirectory: () => ipcRenderer.invoke('get-home-directory'),
  makeDir: (dirPath) => ipcRenderer.invoke('make-dir', dirPath),
  saveFile: (destPath, data) => ipcRenderer.invoke('save-file', destPath, data),
  
  // Persistent storage
  storeGet: (key) => ipcRenderer.invoke('store-get', key),
  storeSet: (key, value) => ipcRenderer.invoke('store-set', key, value),
  storeDelete: (key) => ipcRenderer.invoke('store-delete', key),
  storeGetAll: () => ipcRenderer.invoke('store-get-all'),
});
