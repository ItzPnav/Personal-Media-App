import { useState, useEffect, useCallback } from 'react';
import { FileItem, FileType } from './types';

interface FileSystemHook {
  files: FileItem[];
  currentPath: string;
  loading: boolean;
  error: string | null;
  navigateTo: (path: string) => Promise<void>;
  loadDirectory: (path: string) => Promise<void>;
  getHomeDirectory: () => Promise<string>;
}

export const useFileSystem = (): FileSystemHook => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if Electron API is available
  const isElectronAvailable = typeof window !== 'undefined' && window.electronAPI;

  // Get file type from name
  const getFileType = (name: string, isDirectory: boolean): FileType => {
    if (isDirectory) return 'folder';
    const ext = name.toLowerCase().split('.').pop() || '';
    if (['mp4', 'mkv', 'webm', 'avi', 'mov'].includes(ext)) return 'video';
    if (['jpg', 'jpeg', 'png', 'webp', 'bmp'].includes(ext)) return 'image';
    if (ext === 'gif') return 'gif';
    if (ext === 'pdf') return 'pdf';
    return 'unknown';
  };

  // Convert electron file to FileItem
  const convertToFileItem = async (electronFile: any, parentPath: string): Promise<FileItem> => {
    const fileType = getFileType(electronFile.name, electronFile.isDirectory);
    
    let size = undefined;
    let modified = undefined;
    
    try {
      if (isElectronAvailable && electronFile.isFile) {
        const stats = await window.electronAPI.getFileStats(electronFile.path);
        size = `${(stats.size / 1024 / 1024).toFixed(1)} MB`;
        modified = new Date(stats.modified).toLocaleDateString();
      }
    } catch (err) {
      console.error('Error getting file stats:', err);
    }

    return {
      id: electronFile.path,
      name: electronFile.name,
      type: fileType,
      path: electronFile.path,
      parentId: parentPath,
      size,
      modified,
      url: electronFile.isFile ? `file://${electronFile.path}` : undefined,
      createdAt: Date.now(),
      accessCount: 0,
      isStarred: false,
      isTrashed: false,
    };
  };

  // Load directory from file system
  const loadDirectory = useCallback(async (path: string) => {
    if (!isElectronAvailable) {
      setError('Electron API not available');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const electronFiles = await window.electronAPI.readDirectory(path);
      const fileItems = await Promise.all(
        electronFiles.map(f => convertToFileItem(f, path))
      );
      
      setFiles(fileItems);
      setCurrentPath(path);
    } catch (err) {
      console.error('Error loading directory:', err);
      setError('Failed to load directory');
    } finally {
      setLoading(false);
    }
  }, [isElectronAvailable]);

  // Navigate to a directory
  const navigateTo = useCallback(async (path: string) => {
    await loadDirectory(path);
  }, [loadDirectory]);

  // Get home directory
  const getHomeDirectory = useCallback(async (): Promise<string> => {
    if (!isElectronAvailable) return '';
    try {
      return await window.electronAPI.getHomeDirectory();
    } catch (err) {
      console.error('Error getting home directory:', err);
      return '';
    }
  }, [isElectronAvailable]);

  // Load home directory on mount
  useEffect(() => {
    const init = async () => {
      const homePath = await getHomeDirectory();
      if (homePath) {
        await loadDirectory(homePath);
      }
    };
    init();
  }, []);

  return {
    files,
    currentPath,
    loading,
    error,
    navigateTo,
    loadDirectory,
    getHomeDirectory,
  };
};