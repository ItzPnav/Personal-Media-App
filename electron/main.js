const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let store;
let mainWindow = null;

// Initialize electron-store (it's an ES module, so we need to import it dynamically)
async function initStore() {
  const Store = (await import('electron-store')).default;
  store = new Store();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,  // ← ADD THIS LINE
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
    // Open DevTools with F12 key
    mainWindow.webContents.on('before-input-event', (event, input) => {
      if (input.key === 'F12') {
        mainWindow.webContents.toggleDevTools();
      }
    });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await initStore();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// ============================================
// IPC Handlers - File System Operations
// ============================================

// Read directory
ipcMain.handle('read-directory', async (event, dirPath) => {
  try {
    const items = await fs.promises.readdir(dirPath, { withFileTypes: true });
    return items.map(item => ({
      name: item.name,
      path: path.join(dirPath, item.name),
      isDirectory: item.isDirectory(),
      isFile: item.isFile(),
    }));
  } catch (error) {
    console.error('Error reading directory:', error);
    throw error;
  }
});

// Get file stats
ipcMain.handle('get-file-stats', async (event, filePath) => {
  try {
    const stats = await fs.promises.stat(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      isDirectory: stats.isDirectory(),
      isFile: stats.isFile(),
    };
  } catch (error) {
    console.error('Error getting file stats:', error);
    throw error;
  }
});

// Rename file/folder
ipcMain.handle('rename-item', async (event, oldPath, newPath) => {
  try {
    await fs.promises.rename(oldPath, newPath);
    return { success: true };
  } catch (error) {
    console.error('Error renaming item:', error);
    throw error;
  }
});

// Delete (move to trash)
ipcMain.handle('move-to-trash', async (event, itemPath) => {
  try {
    const trash = store.get('trash', []);

    trash.push({
      originalPath: itemPath,
      name: path.basename(itemPath),
      deletedAt: new Date().toISOString(),
    });

    store.set('trash', trash);

    return { success: true };
  } catch (error) {
    console.error('Error moving to trash:', error);
    throw error;
  }
});

// Copy file/folder
ipcMain.handle('copy-item', async (event, sourcePath, destPath) => {
  try {
    const stats = await fs.promises.stat(sourcePath);

    if (stats.isFile()) {
      await fs.promises.copyFile(sourcePath, destPath);
    } else {
      await copyDirectory(sourcePath, destPath);
    }

    return { success: true };
  } catch (error) {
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
    } else {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

// Move file/folder
ipcMain.handle('move-item', async (event, sourcePath, destPath) => {
  try {
    await fs.promises.rename(sourcePath, destPath);
    return { success: true };
  } catch (error) {
    console.error('Error moving item:', error);
    throw error;
  }
});

// Delete permanently
ipcMain.handle('delete-permanently', async (event, itemPath) => {
  try {
    const stats = await fs.promises.stat(itemPath);

    if (stats.isFile()) {
      await fs.promises.unlink(itemPath);
    } else {
      await fs.promises.rm(itemPath, { recursive: true, force: true });
    }

    return { success: true };
  } catch (error) {
    console.error('Error deleting permanently:', error);
    throw error;
  }
});

// Ensure a directory exists (recursive)
ipcMain.handle('make-dir', async (event, dirPath) => {
  try {
    await fs.promises.mkdir(dirPath, { recursive: true });
    return { success: true };
  } catch (err) {
    console.error('Error making directory:', err);
    throw err;
  }
});

// Write raw data to a file (ArrayBuffer passed from renderer)
ipcMain.handle('save-file', async (event, destPath, data) => {
  try {
    // data is transferred as a Uint8Array-like object
    const buffer = Buffer.from(data);
    await fs.promises.writeFile(destPath, buffer);
    return { success: true };
  } catch (err) {
    console.error('Error saving file:', err);
    throw err;
  }
});

// Open file dialog
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'openDirectory', 'multiSelections']
  });
  return result.filePaths;
});

// Get user's home directory
ipcMain.handle('get-home-directory', () => {
  return app.getPath('home');
});

// ============================================
// IPC Handlers - Persistent Storage
// ============================================

// Get from store
ipcMain.handle('store-get', (event, key) => {
  return store.get(key);
});

// Set in store
ipcMain.handle('store-set', (event, key, value) => {
  store.set(key, value);
  return { success: true };
});

// Delete from store
ipcMain.handle('store-delete', (event, key) => {
  store.delete(key);
  return { success: true };
});

// Get all store data
ipcMain.handle('store-get-all', () => {
  return store.store;
});