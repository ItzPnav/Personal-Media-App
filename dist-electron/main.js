"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const electron_store_1 = __importDefault(require("electron-store"));
// Initialize persistent storage
const store = new electron_store_1.default();
let mainWindow = null;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        frame: true,
        titleBarStyle: 'default',
        backgroundColor: '#1a1a1a',
        show: false,
    });
    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
    });
    // Load app
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
electron_1.app.whenReady().then(createWindow);
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    if (electron_1.BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
// ============================================
// IPC Handlers - File System Operations
// ============================================
// Read directory
electron_1.ipcMain.handle('read-directory', async (event, dirPath) => {
    try {
        const items = await fs.promises.readdir(dirPath, { withFileTypes: true });
        return items.map(item => ({
            name: item.name,
            path: path.join(dirPath, item.name),
            isDirectory: item.isDirectory(),
            isFile: item.isFile(),
        }));
    }
    catch (error) {
        console.error('Error reading directory:', error);
        throw error;
    }
});
// Get file stats
electron_1.ipcMain.handle('get-file-stats', async (event, filePath) => {
    try {
        const stats = await fs.promises.stat(filePath);
        return {
            size: stats.size,
            created: stats.birthtime,
            modified: stats.mtime,
            isDirectory: stats.isDirectory(),
            isFile: stats.isFile(),
        };
    }
    catch (error) {
        console.error('Error getting file stats:', error);
        throw error;
    }
});
// Rename file/folder
electron_1.ipcMain.handle('rename-item', async (event, oldPath, newPath) => {
    try {
        await fs.promises.rename(oldPath, newPath);
        return { success: true };
    }
    catch (error) {
        console.error('Error renaming item:', error);
        throw error;
    }
});
// Delete (move to trash)
electron_1.ipcMain.handle('move-to-trash', async (event, itemPath) => {
    try {
        const trash = store.get('trash') || [];
        trash.push({
            originalPath: itemPath,
            name: path.basename(itemPath),
            deletedAt: new Date().toISOString(),
        });
        store.set('trash', trash);
        return { success: true };
    }
    catch (error) {
        console.error('Error moving to trash:', error);
        throw error;
    }
});
// Copy file/folder
electron_1.ipcMain.handle('copy-item', async (event, sourcePath, destPath) => {
    try {
        const stats = await fs.promises.stat(sourcePath);
        if (stats.isFile()) {
            await fs.promises.copyFile(sourcePath, destPath);
        }
        else {
            await copyDirectory(sourcePath, destPath);
        }
        return { success: true };
    }
    catch (error) {
        console.error('Error copying item:', error);
        throw error;
    }
});
async function copyDirectory(src, dest) {
    await fs.promises.mkdir(dest, { recursive: true });
    const entries = await fs.promises.readdir(src, { withFileTypes: true });
    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            await copyDirectory(srcPath, destPath);
        }
        else {
            await fs.promises.copyFile(srcPath, destPath);
        }
    }
}
// Move file/folder
electron_1.ipcMain.handle('move-item', async (event, sourcePath, destPath) => {
    try {
        await fs.promises.rename(sourcePath, destPath);
        return { success: true };
    }
    catch (error) {
        console.error('Error moving item:', error);
        throw error;
    }
});
// Delete permanently
electron_1.ipcMain.handle('delete-permanently', async (event, itemPath) => {
    try {
        const stats = await fs.promises.stat(itemPath);
        if (stats.isFile()) {
            await fs.promises.unlink(itemPath);
        }
        else {
            await fs.promises.rm(itemPath, { recursive: true, force: true });
        }
        return { success: true };
    }
    catch (error) {
        console.error('Error deleting permanently:', error);
        throw error;
    }
});
// Open file dialog
electron_1.ipcMain.handle('open-file-dialog', async () => {
    const result = await electron_1.dialog.showOpenDialog({
        properties: ['openFile', 'openDirectory', 'multiSelections']
    });
    return result.filePaths;
});
// Get user's home directory
electron_1.ipcMain.handle('get-home-directory', () => {
    return electron_1.app.getPath('home');
});
// ============================================
// IPC Handlers - Persistent Storage
// ============================================
// Get from store
electron_1.ipcMain.handle('store-get', (event, key) => {
    return store.get(key);
});
// Set in store
electron_1.ipcMain.handle('store-set', (event, key, value) => {
    store.set(key, value);
    return { success: true };
});
// Delete from store
electron_1.ipcMain.handle('store-delete', (event, key) => {
    store.delete(key);
    return { success: true };
});
// Get all store data
electron_1.ipcMain.handle('store-get-all', () => {
    return store.store;
});
