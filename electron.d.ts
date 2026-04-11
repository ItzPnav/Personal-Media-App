export interface ElectronAPI {
  // File system operations
  readDirectory: (dirPath: string) => Promise<Array<{
    name: string;
    path: string;
    isDirectory: boolean;
    isFile: boolean;
  }>>;
  getFileStats: (filePath: string) => Promise<{
    size: number;
    created: Date;
    modified: Date;
    isDirectory: boolean;
    isFile: boolean;
  }>;
  renameItem: (oldPath: string, newPath: string) => Promise<{ success: boolean }>;
  moveToTrash: (itemPath: string) => Promise<{ success: boolean }>;
  copyItem: (sourcePath: string, destPath: string) => Promise<{ success: boolean }>;
  moveItem: (sourcePath: string, destPath: string) => Promise<{ success: boolean }>;
  deletePermanently: (itemPath: string) => Promise<{ success: boolean }>;
  openFileDialog: () => Promise<string[]>;
  getHomeDirectory: () => Promise<string>;
  makeDir: (dirPath: string) => Promise<{ success: boolean }>;
  saveFile: (destPath: string, data: Uint8Array) => Promise<{ success: boolean }>;
  
  // Persistent storage
  storeGet: (key: string) => Promise<any>;
  storeSet: (key: string, value: any) => Promise<{ success: boolean }>;
  storeDelete: (key: string) => Promise<{ success: boolean }>;
  storeGetAll: () => Promise<any>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
