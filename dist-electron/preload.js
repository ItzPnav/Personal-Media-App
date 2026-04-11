"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // File system operations
    readDirectory: (dirPath) => electron_1.ipcRenderer.invoke('read-directory', dirPath),
    getFileStats: (filePath) => electron_1.ipcRenderer.invoke('get-file-stats', filePath),
    renameItem: (oldPath, newPath) => electron_1.ipcRenderer.invoke('rename-item', oldPath, newPath),
    moveToTrash: (itemPath) => electron_1.ipcRenderer.invoke('move-to-trash', itemPath),
    copyItem: (sourcePath, destPath) => electron_1.ipcRenderer.invoke('copy-item', sourcePath, destPath),
    moveItem: (sourcePath, destPath) => electron_1.ipcRenderer.invoke('move-item', sourcePath, destPath),
    deletePermanently: (itemPath) => electron_1.ipcRenderer.invoke('delete-permanently', itemPath),
    openFileDialog: () => electron_1.ipcRenderer.invoke('open-file-dialog'),
    getHomeDirectory: () => electron_1.ipcRenderer.invoke('get-home-directory'),
    // Persistent storage
    storeGet: (key) => electron_1.ipcRenderer.invoke('store-get', key),
    storeSet: (key, value) => electron_1.ipcRenderer.invoke('store-set', key, value),
    storeDelete: (key) => electron_1.ipcRenderer.invoke('store-delete', key),
    storeGetAll: () => electron_1.ipcRenderer.invoke('store-get-all'),
});
