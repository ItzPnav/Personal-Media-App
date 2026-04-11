
import React, { useState, useEffect, useCallback, useMemo } from 'react';

import { MOCK_FILES } from './mockData';
import { FileItem, BreadcrumbItem, ContextMenuState, FileType } from './types';
import Explorer from './components/Explorer';
import Breadcrumbs from './components/Breadcrumbs';
import ViewerOverlay from './components/ViewerOverlay';
import ContextMenu from './components/ContextMenu';
import UploadStatus from './components/UploadStatus';
import InfoModal from './components/InfoModal';
import RenameModal from './components/RenameModal';
import NewFolderModal from './components/NewFolderModal';
import MoveModal from './components/MoveModal';
import ReelsView from './components/ReelsView';
import {
  LayoutGrid, List, Search, Settings,
  ChevronLeft, ChevronRight, Plus, Upload, Trash2, Star, Home, Clock, LayoutDashboard, Clapperboard
} from 'lucide-react';

const App: React.FC = () => {
  // File System State
  const [files, setFiles] = useState<FileItem[]>(() => {
    const saved = localStorage.getItem('omniview-files');
    if (saved) return JSON.parse(saved);
    // use mock dataset only while developing; production should start empty
    if (process.env.NODE_ENV === 'development') {
      return MOCK_FILES;
    }
    return [
      { id: 'root', name: 'Home', type: 'folder', path: '/', parentId: null }
    ];
  });

  const [viewFilter, setViewFilter] = useState<'home' | 'all' | 'recent' | 'starred' | 'trash' | 'reels'>('home');
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeFile, setActiveFile] = useState<FileItem | null>(null);
  const [infoFile, setInfoFile] = useState<FileItem | null>(null);
  const [renamingFile, setRenamingFile] = useState<FileItem | null>(null);
  const [moveDialogIds, setMoveDialogIds] = useState<string[] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // UI States
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ x: 0, y: 0, visible: false, targetId: null });
  const [uploads, setUploads] = useState<{ name: string; progress: number; status: 'uploading' | 'complete' | 'error' }[]>([]);

  // directory where uploaded/copied media should be stored permanently
  const STORAGE_DIR = `C:\\pnav\\extra\\my media storage (FRAGILE)`;
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('omniview-files', JSON.stringify(files));
  }, [files]);

  // When the app initializes, any file item that already has a physical
  // fsPath (from a previous import) may not have a valid URL anymore
  // (object URLs are gone after reload).  Fix those up so the viewer can
  // still load them.
  // Fixup URLs for items saved with an fsPath so they can be opened after reload
useEffect(() => {
  setFiles(prev =>
    prev.map(f => {
      if (f.fsPath) {
        const fileUrl = `file:///${f.fsPath.replace(/\\/g, '/')}`;
        if (f.url !== fileUrl) {
          return { ...f, url: fileUrl };
        }
      }
      return f;
    })
  );
}, []);

  // fixup urls for items that were saved with an fsPath so they can be opened after reload
  useEffect(() => {
    setFiles(prev => prev.map(f => {
      if (f.fsPath && f.url !== `file://${f.fsPath}`) {
        return { ...f, url: `file://${f.fsPath}` };
      }
      return f;
    }));
  }, []);

  // Navigation History
  const [history, setHistory] = useState<string[]>(['root']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentFolder = useMemo(() =>
    files.find(f => f.id === currentFolderId) || files[0],
    [currentFolderId, files]
  );

  const recentFiles = useMemo(() => {
    return files
      .filter(f => f.type !== 'folder' && !f.isTrashed && f.lastOpenedAt)
      .sort((a, b) => (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0))
      .slice(0, 25);
  }, [files]);

  const allVideos = useMemo(() => {
    return files.filter(f => f.type === 'video' && !f.isTrashed);
  }, [files]);

  const suggestedFolders = useMemo(() => {
    return files
      .filter(f => f.type === 'folder' && !f.isTrashed && f.id !== 'root')
      .sort((a, b) => (b.accessCount || 0) - (a.accessCount || 0))
      .slice(0, 4);
  }, [files]);

  const suggestedFiles = useMemo(() => {
    const now = Date.now();
    return files
      .filter(f => f.type !== 'folder' && !f.isTrashed)
      .map(f => {
        const recencyBoost = (f.lastOpenedAt && (now - f.lastOpenedAt) < 86400000) ? 10 : 0;
        const score = (f.accessCount || 0) * 2 + recencyBoost;
        return { ...f, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, [files]);

  const filteredFiles = useMemo(() => {
    let list = files;

    if (viewFilter === 'starred') {
      list = list.filter(f => f.isStarred && !f.isTrashed);
    } else if (viewFilter === 'trash') {
      list = list.filter(f => f.isTrashed);
    } else if (viewFilter === 'recent') {
      list = recentFiles;
    } else if (viewFilter === 'reels') {
      list = allVideos;
    } else if (viewFilter === 'all') {
      list = list.filter(f => f.parentId === currentFolderId && !f.isTrashed);
    } else {
      list = [];
    }

    if (searchQuery && viewFilter !== 'home') {
      list = list.filter(f =>
        f.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return list;
  }, [currentFolderId, searchQuery, files, viewFilter, recentFiles, allVideos]);

  const breadcrumbs = useMemo(() => {
    if (viewFilter !== 'all') return [{ id: viewFilter, name: viewFilter.charAt(0).toUpperCase() + viewFilter.slice(1) }];
    const items: BreadcrumbItem[] = [];
    let curr = currentFolder;
    while (curr) {
      items.unshift({ id: curr.id, name: curr.name });
      const parent = files.find(f => f.id === curr.parentId);
      if (!parent) break;
      curr = parent;
    }
    return items;
  }, [currentFolder, files, viewFilter]);

  const performMove = useCallback(
    (idsToProcess: string[], destinationFolderId: string) => {
      const destinationFolder = files.find(
        (f) => f.id === destinationFolderId && f.type === 'folder' && !f.isTrashed
      );
      if (!destinationFolder) return;

      setFiles((prev) => {
        const pathUpdates: Record<string, string> = {};
        return prev.map((f) => {
          if (idsToProcess.includes(f.id)) {
            const newPath = `${destinationFolder.path === '/' ? '' : destinationFolder.path}/${f.name}`;
            if (f.type === 'folder') {
              pathUpdates[f.path] = newPath;
            }
            return { ...f, parentId: destinationFolder.id, path: newPath };
          }
          for (const [oldParentPath, newParentPath] of Object.entries(pathUpdates)) {
            if (f.path.startsWith(oldParentPath + '/')) {
              return { ...f, path: f.path.replace(oldParentPath, newParentPath) };
            }
          }
          return f;
        });
      });
      setSelectedIds([]);
    },
    [files]
  );

  const navigateTo = useCallback((folderId: string) => {
    setViewFilter('all');
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(folderId);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentFolderId(folderId);
    setSearchQuery('');
    setSelectedIds([]);
  }, [history, historyIndex]);

  const handleOpen = useCallback((file: FileItem) => {
    setFiles(prev => prev.map(f => f.id === file.id ? {
      ...f,
      lastOpenedAt: Date.now(),
      accessCount: (f.accessCount || 0) + 1
    } : f));

    if (file.type === 'folder') {
      navigateTo(file.id);
    } else {
      setActiveFile(file);
    }
  }, [navigateTo]);

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setCurrentFolderId(history[historyIndex - 1]);
      setSelectedIds([]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setCurrentFolderId(history[historyIndex + 1]);
      setSelectedIds([]);
    }
  };

  const handleToggleStar = (id: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, isStarred: !f.isStarred } : f));
  };

  const handleBackgroundClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const isFileItem = !!target.closest('[data-file-id]');
    const isInteractive = !!target.closest('button, input, a, nav, aside, header, [role="menu"]');

    if (!isFileItem && !isInteractive) {
      setSelectedIds([]);
      setContextMenu(prev => ({ ...prev, visible: false }));
    }
  };

  // track whether the "new folder" modal is visible
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);

  const createNewFolder = () => {
    // if the user is in a filtered view that doesn't show the workspace
    // switch back to the normal "all" view so the folder will be visible
    if (viewFilter !== 'all') {
      setViewFilter('all');
    }
    setShowNewFolderModal(true);
  };

  const handleCreateFolder = async (name: string) => {
    let fsFolderPath: string | undefined;
    if (window.electronAPI) {
      try {
        // use current folder's fsPath if it exists, otherwise store at root
        const base = currentFolder.fsPath || STORAGE_DIR;
        // folder name may conflict, prefix with timestamp for uniqueness
        const folderName = `${Date.now()}_${name}`;
        fsFolderPath = `${base}\\${folderName}`;
        await window.electronAPI.makeDir(fsFolderPath);
      } catch (err) {
        console.error('failed to create directory on disk', err);
      }
    }

    const newF: FileItem = {
      id: `fold-${Date.now()}`,
      name,
      type: 'folder',
      path: `${currentFolder.path === '/' ? '' : currentFolder.path}/${name}`,
      parentId: currentFolderId,
      modified: new Date().toLocaleDateString(),
      createdAt: Date.now(),
      accessCount: 0,
      fsPath: fsFolderPath,
    };
    setFiles(prev => [...prev, newF]);
    setShowNewFolderModal(false);
    setSelectedIds([]);

    // navigate into the new folder immediately so imports go there
    navigateTo(newF.id);
  };

  const handleEmptyTrash = () => {
    const trashedItems = files.filter(f => f.isTrashed);
    if (trashedItems.length === 0) return;
    const confirmed = window.confirm(`Are you sure you want to permanently delete ${trashedItems.length} items from the bin?`);
    if (confirmed) {
      setFiles(prev => prev.filter(f => !f.isTrashed));
      setSelectedIds([]);
    }
  };

  const handleRename = (target: FileItem, newName: string) => {
    if (newName.includes('/')) {
      alert('Name cannot contain forward slashes.');
      return;
    }

    setFiles(prev => {
      const oldPath = target.path;
      const lastSlashIndex = oldPath.lastIndexOf('/');
      const parentPath = lastSlashIndex !== -1 ? oldPath.substring(0, lastSlashIndex) : '';
      const newPath = `${parentPath}/${newName}`;

      return prev.map(f => {
        if (f.id === target.id) {
          return { ...f, name: newName, path: newPath, modified: new Date().toLocaleDateString() };
        }
        // Recursive path update for children if folder
        if (target.type === 'folder' && f.path.startsWith(oldPath + '/')) {
          return { ...f, path: f.path.replace(oldPath, newPath) };
        }
        return f;
      });
    });
    setRenamingFile(null);
  };

  const handleAction = useCallback((action: string, targetId?: string) => {
    let idsToProcess = selectedIds;
    if (targetId && !selectedIds.includes(targetId)) {
      idsToProcess = [targetId];
    } else if (!targetId && selectedIds.length === 0) {
      if (!['paste', 'newFolder'].includes(action)) return;
    } else if (targetId && selectedIds.includes(targetId)) {
      idsToProcess = selectedIds;
    }

    switch (action) {
      case 'newFolder':
        createNewFolder();
        break;
      case 'star':
        const anyUnstarred = files.some(f => idsToProcess.includes(f.id) && !f.isStarred);
        setFiles(prev => prev.map(f => idsToProcess.includes(f.id) ? { ...f, isStarred: anyUnstarred } : f));
        break;
      case 'delete':
        {
          const targets = files.filter(f => idsToProcess.includes(f.id));
          const pathsToTrash = targets.map(t => t.path);
          setFiles(prev => prev.map(f => {
            const isTarget = idsToProcess.includes(f.id);
            const isDescendant = pathsToTrash.some(p => f.path === p || f.path.startsWith(p + '/'));
            if (isTarget || isDescendant) return { ...f, isTrashed: true };
            return f;
          }));
          setSelectedIds([]);
        }
        break;
      case 'restore':
        {
          const targets = files.filter(f => idsToProcess.includes(f.id));
          const pathsToRestore = targets.map(t => t.path);
          setFiles(prev => prev.map(f => {
            const isTarget = idsToProcess.includes(f.id);
            const isDescendant = pathsToRestore.some(p => f.path === p || f.path.startsWith(p + '/'));
            if (isTarget || isDescendant) return { ...f, isTrashed: false };
            return f;
          }));
          setSelectedIds([]);
        }
        break;
      case 'permanentDelete':
        {
          const targets = files.filter(f => idsToProcess.includes(f.id));
          const pathsToDelete = targets.map(t => t.path);
          const count = targets.length;
          const confirmMsg = count === 1
            ? `Are you sure you want to permanently delete this item? This action cannot be undone.`
            : `Are you sure you want to permanently delete these ${count} items? This action cannot be undone.`;
          if (window.confirm(confirmMsg)) {
            setFiles(prev => prev.filter(f => {
              const isTarget = idsToProcess.includes(f.id);
              const isDescendant = pathsToDelete.some(p => f.path === p || f.path.startsWith(p + '/'));
              return !isTarget && !isDescendant;
            }));
            setSelectedIds([]);
          }
        }
        break;
      case 'duplicate':
        const duplicated = files
          .filter(f => idsToProcess.includes(f.id))
          .map(f => ({
            ...f,
            id: `copy-${Date.now()}-${f.id}`,
            name: `${f.name} (Copy)`,
            createdAt: Date.now()
          }));
        setFiles(prev => [...prev, ...duplicated]);
        break;
      case 'rename':
        const target = files.find(f => f.id === idsToProcess[0]);
        if (target) {
          setRenamingFile(target);
        }
        break;
      case 'open':
        const fileToOpen = files.find(f => f.id === idsToProcess[0]);
        if (fileToOpen) handleOpen(fileToOpen);
        break;
      case 'paste': alert('Items pasted from clipboard.'); break;
      case 'info':
        const fInfo = files.find(f => f.id === idsToProcess[0]);
        if (fInfo) setInfoFile(fInfo);
        break;
      case 'location':
        const locFile = files.find(f => f.id === idsToProcess[0]);
        if (locFile) {
          const targetParent = locFile.parentId || 'root';
          navigateTo(targetParent);
          setTimeout(() => {
            setSelectedIds([locFile.id]);
            setTimeout(() => {
              const element = document.querySelector(`[data-file-id="${locFile.id}"]`);
              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 100);
          }, 100);
        }
        break;
      case 'download':
        idsToProcess.forEach(id => {
          const dlFile = files.find(f => f.id === id);
          if (dlFile && dlFile.url) {
            const link = document.createElement('a');
            link.href = dlFile.url;
            link.download = dlFile.name;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        });
        break;
      case 'move':
        setMoveDialogIds(idsToProcess);
        break;
    }
  }, [files, selectedIds, currentFolderId, currentFolder.path, navigateTo, handleOpen]);

  // Keyboard shortcut for Delete key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || (e.key === 'Backspace' && (e.metaKey || e.ctrlKey))) {
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleAction(viewFilter === 'trash' ? 'permanentDelete' : 'delete');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, viewFilter, handleAction]);

  const handleUpload = (browserFiles: FileList | File[]) => {
    const newFiles = Array.from(browserFiles);
    setUploads(prev => [...prev, ...newFiles.map(f => ({ name: f.name, progress: 0, status: 'uploading' as const }))]);

    newFiles.forEach((file, idx) => {
      let prog = 0;
      const uploadName = file.name;

      const interval = setInterval(() => {
        prog += Math.random() * 20;
        if (prog >= 90) {
          prog = 90;
          clearInterval(interval);
        }
        setUploads(prev =>
          prev.map(u =>
            u.name === uploadName ? { ...u, progress: Math.min(prog, 90) } : u
          )
        );
      }, 300);

      const nameLower = file.name.toLowerCase();
      const ext = nameLower.split('.').pop() || '';
      const detectedType: FileType =
        ext === 'gif' || ext === 'apng'
          ? 'gif'
          : ['jpg', 'jpeg', 'png', 'webp', 'bmp'].includes(ext)
            ? 'image'
            : ['mp4', 'mkv', 'webm', 'avi', 'mov'].includes(ext)
              ? 'video'
              : ext === 'pdf'
                ? 'pdf'
                : 'unknown';

      (async () => {
        let destPath: string | undefined;
        let fileUrl: string;

        // if running inside Electron
        if (window.electronAPI) {
          // if the File object already has a filesystem path (drag/drop or
          // electron open dialog) we can simply copy the file directly
          if ((file as any).path) {
            try {
              const base = currentFolder.fsPath || STORAGE_DIR;
              await window.electronAPI.makeDir(base);
              const source = (file as any).path;
              const nameWithTs = `${Date.now()}_${file.name}`;
              destPath = `${base}\\${nameWithTs}`;
              await window.electronAPI.copyItem(source, destPath);
              fileUrl = `file:///${destPath.replace(/\\/g, '/')}`;
            } catch (e) {
              console.error('error copying to storage', e);
              destPath = undefined;
              fileUrl = URL.createObjectURL(file);
            }
          } else {
            // fallback: the File came from a browser file input, there is no
            // native path. read the bytes and ask main to write them out.
            try {
              const base = currentFolder.fsPath || STORAGE_DIR;
              await window.electronAPI.makeDir(base);
              const nameWithTs = `${Date.now()}_${file.name}`;
              destPath = `${base}\\${nameWithTs}`;
              const arrayBuffer = await file.arrayBuffer();
              const uint8 = new Uint8Array(arrayBuffer);
              await window.electronAPI.saveFile(destPath, uint8);
              fileUrl = `file:///${destPath.replace(/\\/g, '/')}`;
            } catch (e) {
              console.error('error saving file from blob', e);
              destPath = undefined;
              fileUrl = URL.createObjectURL(file);
            }
          }
        } else {
          fileUrl = URL.createObjectURL(file);
        }

        const newFile: FileItem = {
          id: `up-${Date.now()}-${idx}`,
          name: file.name,
          type: detectedType,
          path: `${currentFolder.path === '/' ? '' : currentFolder.path}/${file.name}`,
          parentId: currentFolderId,
          size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
          modified: new Date().toLocaleDateString(),
          url: fileUrl,
          thumbnail: detectedType === 'image' ? URL.createObjectURL(file) : undefined,
          createdAt: Date.now(),
          accessCount: 0,
          fsPath: destPath,
        };
        setFiles(prev => [...prev, newFile]);
        clearInterval(interval);
        setUploads(prev =>
          prev.map(u =>
            u.name === uploadName
              ? { ...u, progress: 100, status: 'complete' }
              : u
          )
        );
      })();
    });
  };

  const handleUploadWithElectron = async () => {
    if (!window.electronAPI) {
      alert('Electron API not available. Please run in desktop app.');
      return;
    }

    try {
      const filePaths = await window.electronAPI.openFileDialog();

      if (!filePaths || filePaths.length === 0) return;

      setUploads(prev => [...prev, ...filePaths.map(path => {
        const name = path.split(/[\\/]/).pop() || path;
        return { name, progress: 0, status: 'uploading' as const };
      })]);
      // determine base storage directory (use current folder if it has one)
      const storageBase = currentFolder.fsPath || STORAGE_DIR;
      await window.electronAPI.makeDir(storageBase);
      for (const filePath of filePaths) {
        try {
          const fileName = filePath.split(/[\\/]/).pop() || filePath;
          let prog = 0;
          const interval = setInterval(() => {
            prog += Math.random() * 20;
            if (prog >= 90) {
              prog = 90;
              clearInterval(interval);
            }
            setUploads(prev =>
              prev.map(u =>
                u.name === fileName ? { ...u, progress: Math.min(prog, 90) } : u
              )
            );
          }, 300);

          const stats = await window.electronAPI.getFileStats(filePath);

          const ext = fileName.toLowerCase().split('.').pop() || '';
          const detectedType: FileType =
            ext === 'gif' || ext === 'apng'
              ? 'gif'
              : ['jpg', 'jpeg', 'png', 'webp', 'bmp'].includes(ext)
                ? 'image'
                : ['mp4', 'mkv', 'webm', 'avi', 'mov'].includes(ext)
                  ? 'video'
                  : ext === 'pdf'
                    ? 'pdf'
                    : 'unknown';

          // copy selected file into storage base directory
          const uniqueName = `${Date.now()}_${fileName}`;
          const destPath = `${storageBase}\\${uniqueName}`;
          await window.electronAPI.copyItem(filePath, destPath);

          const newFile: FileItem = {
            id: `file-${Date.now()}-${Math.random()}`,
            name: fileName,
            type: detectedType,
            path: `${currentFolder.path === '/' ? '' : currentFolder.path}/${fileName}`,
            parentId: currentFolderId,
            size: `${(stats.size / 1024 / 1024).toFixed(1)} MB`,
            modified: new Date(stats.modified).toLocaleDateString(),
            url: `file:///${destPath.replace(/\\/g, '/')}`,
            createdAt: Date.now(),
            accessCount: 0,
            isStarred: false,
            isTrashed: false,
            fsPath: destPath,
          };

          setFiles(prev => [...prev, newFile]);

          setUploads(prev => prev.map(u =>
            u.name === fileName ? { ...u, progress: 100, status: 'complete' } : u
          ));
          clearInterval(interval);

        } catch (err) {
          console.error('Error importing file:', filePath, err);
        }
      }

      setTimeout(() => setUploads([]), 2000);

    } catch (err) {
      console.error('Error opening file dialog:', err);
    }
  };

  return (
    <div
      className={`flex flex-col h-screen select-none transition-all duration-700 ${isDraggingOver ? 'bg-blue-600/10 backdrop-brightness-110' : 'bg-zinc-950'}`}
      onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={(e) => { e.preventDefault(); setIsDraggingOver(false); if (e.dataTransfer.files.length > 0) handleUpload(e.dataTransfer.files); }}
      onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY, visible: true, targetId: null }); }}
      onClick={handleBackgroundClick}
    >
      <header className="h-16 border-b border-white/5 bg-zinc-900/40 backdrop-blur-2xl flex items-center px-6 gap-6 flex-shrink-0 relative z-40" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          <button onClick={goBack} disabled={historyIndex === 0} className="p-2 hover:bg-white/5 rounded-xl disabled:opacity-20 transition-all active:scale-90">
            <ChevronLeft size={20} />
          </button>
          <button onClick={goForward} disabled={historyIndex === history.length - 1} className="p-2 hover:bg-white/5 rounded-xl disabled:opacity-20 transition-all active:scale-90">
            <ChevronRight size={20} />
          </button>
        </div>
        <Breadcrumbs items={breadcrumbs} onNavigate={navigateTo} />
        <div className="flex-grow flex justify-center">
          <div className="relative w-full max-w-lg group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-blue-500 transition-colors" size={16} />
            <input
              type="text"
              placeholder="Search documents, media, folders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-800/50 border border-white/5 rounded-xl py-2.5 pl-11 pr-4 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all placeholder:text-zinc-600"
            />
          </div>
        </div>
        <div className="flex items-center gap-4">
          {viewFilter === 'trash' ? (
            <button
              onClick={handleEmptyTrash}
              disabled={files.filter(f => f.isTrashed).length === 0}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-[0_10px_20px_rgba(220,38,38,0.2)] hover:shadow-[0_10px_25px_rgba(220,38,38,0.4)] active:scale-95"
            >
              <Trash2 size={18} />
              <span className="hidden lg:inline tracking-tight">Empty Trash</span>
            </button>
          ) : (
            <button
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.multiple = true;
                input.onchange = (e: any) => handleUpload(e.target.files);
                input.click();
              }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-[0_10px_20px_rgba(37,99,235,0.2)] hover:shadow-[0_10px_25px_rgba(37,99,235,0.4)] active:scale-95"
            >
              <Upload size={18} />
              <span className="hidden lg:inline tracking-tight">Import Files</span>
            </button>
          )}
          <div className="h-8 w-px bg-white/10" />
          <button onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="p-2.5 hover:bg-white/5 rounded-xl text-zinc-400 hover:text-white transition-all">
            {viewMode === 'grid' ? <List size={20} /> : <LayoutGrid size={20} />}
          </button>
          <button className="p-2.5 hover:bg-white/5 rounded-xl text-zinc-400 hover:text-white transition-all">
            <Settings size={20} />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 border-r border-white/5 bg-zinc-900/20 p-6 flex flex-col gap-8 hidden md:flex" onClick={(e) => e.stopPropagation()}>
          <nav className="space-y-1">
            <button
              onClick={() => setViewFilter('home')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${viewFilter === 'home' ? 'bg-blue-600/10 text-blue-400 shadow-sm' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
            >
              <LayoutDashboard size={18} />
              Home
            </button>
            <button
              onClick={() => setViewFilter('all')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${viewFilter === 'all' ? 'bg-zinc-800/50 text-white shadow-sm' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
            >
              <Home size={18} />
              All Files
            </button>
            <button
              onClick={() => setViewFilter('reels')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${viewFilter === 'reels' ? 'bg-pink-600/10 text-pink-400 shadow-sm' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
            >
              <Clapperboard size={18} />
              Reels
            </button>
            <button
              onClick={() => setViewFilter('recent')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${viewFilter === 'recent' ? 'bg-purple-500/10 text-purple-400 shadow-sm' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
            >
              <Clock size={18} />
              Recent
            </button>
            <button
              onClick={() => setViewFilter('starred')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${viewFilter === 'starred' ? 'bg-yellow-500/10 text-yellow-500 shadow-sm' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
            >
              <Star size={18} />
              Favorites
            </button>
            <button
              onClick={() => setViewFilter('trash')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${viewFilter === 'trash' ? 'bg-red-500/10 text-red-400 shadow-sm' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
            >
              <Trash2 size={18} />
              Bin
            </button>
          </nav>
          <div className="pt-4 border-t border-white/5">
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-4 px-4">Workspace</h3>
            <button
              onClick={createNewFolder}
              className="w-full flex items-center justify-center gap-2 bg-zinc-800/50 hover:bg-zinc-800 border border-white/5 text-zinc-200 py-3 rounded-2xl text-sm font-semibold transition-all shadow-sm active:scale-95"
            >
              <Plus size={20} className="text-blue-500" />
              New Folder
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto bg-zinc-950 p-8 cursor-default">
          {isDraggingOver && (
            <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none bg-blue-600/5 backdrop-blur-sm transition-all duration-500">
              <div className="bg-blue-600 text-white px-10 py-6 rounded-[2.5rem] shadow-[0_30px_60px_rgba(37,99,235,0.3)] flex flex-col items-center gap-4 animate-in zoom-in-90 duration-300">
                <div className="p-4 bg-white/20 rounded-full">
                  <Upload size={40} className="animate-bounce" />
                </div>
                <span className="text-xl font-bold tracking-tight">Drop items to upload</span>
              </div>
            </div>
          )}

          {viewFilter === 'reels' ? (
            <ReelsView
              videos={allVideos}
              onToggleStar={handleToggleStar}
              onContextMenu={(id, x, y) => {
                setSelectedIds([id]);
                setContextMenu({ x, y, visible: true, targetId: id });
              }}
            />
          ) : viewFilter === 'home' ? (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="mb-10">
                <h1 className="text-3xl font-extrabold tracking-tight text-white">Welcome Back</h1>
                <p className="text-zinc-500 mt-2 text-sm">Here is what's happening with your workspace.</p>
              </div>
              <section className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <LayoutDashboard size={14} className="text-blue-500" />
                    Suggested Folders
                  </h2>
                </div>
                {suggestedFolders.length > 0 ? (
                  <Explorer
                    files={suggestedFolders}
                    viewMode="grid"
                    selectedIds={selectedIds}
                    onToggleStar={handleToggleStar}
                    onSelect={(id, multi) => setSelectedIds(multi ? (prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]) : [id])}
                    onOpen={handleOpen}
                    onContextMenu={(id, x, y) => {
                      if (!selectedIds.includes(id)) setSelectedIds([id]);
                      setContextMenu({ x, y, visible: true, targetId: id });
                    }}
                  />
                ) : (
                  <div className="bg-zinc-900/40 border border-white/5 rounded-3xl p-10 text-center text-zinc-500">
                    Folders you visit often will appear here.
                  </div>
                )}
              </section>
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                    <Star size={14} className="text-yellow-500" />
                    Priority Items
                  </h2>
                </div>
                {suggestedFiles.length > 0 ? (
                  <Explorer
                    files={suggestedFiles}
                    viewMode={viewMode}
                    selectedIds={selectedIds}
                    onToggleStar={handleToggleStar}
                    onSelect={(id, multi) => setSelectedIds(multi ? (prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]) : [id])}
                    onOpen={handleOpen}
                    onContextMenu={(id, x, y) => {
                      if (!selectedIds.includes(id)) setSelectedIds([id]);
                      setContextMenu({ x, y, visible: true, targetId: id });
                    }}
                  />
                ) : (
                  <div className="bg-zinc-900/40 border border-white/5 rounded-3xl p-10 text-center text-zinc-500">
                    No activity detected yet. Start exploring your files.
                  </div>
                )}
              </section>
            </div>
          ) : (
            <>
              <div className="mb-10 flex items-end justify-between pointer-events-none">
                <div className="pointer-events-auto">
                  <h1 className="text-3xl font-extrabold tracking-tight text-white capitalize">{viewFilter === 'all' ? currentFolder.name : viewFilter}</h1>
                  <p className="text-xs text-zinc-500 mt-2 font-medium flex items-center gap-2 uppercase tracking-widest">
                    Storage: <span className="text-zinc-400">12.5 GB of 50 GB Used</span>
                  </p>
                </div>
                <div className="flex items-center gap-4 pointer-events-auto">
                  <span className="text-[11px] font-bold bg-zinc-900 border border-white/5 text-zinc-500 py-1.5 px-3 rounded-full uppercase tracking-wider">{filteredFiles.length} Objects</span>
                </div>
              </div>
              <Explorer
                files={filteredFiles}
                viewMode={viewMode}
                selectedIds={selectedIds}
                onToggleStar={handleToggleStar}
                onSelect={(id, multi) => {
                  if (multi) {
                    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
                  } else {
                    setSelectedIds([id]);
                  }
                }}
                onOpen={handleOpen}
                onContextMenu={(id, x, y) => {
                  if (!selectedIds.includes(id)) setSelectedIds([id]);
                  setContextMenu({ x, y, visible: true, targetId: id });
                }}
              />
            </>
          )}
        </main>
      </div>

      {activeFile && (<ViewerOverlay file={activeFile} onClose={() => setActiveFile(null)} />)}
      {infoFile && (<InfoModal file={infoFile} onClose={() => setInfoFile(null)} />)}
      {renamingFile && (<RenameModal file={renamingFile} onClose={() => setRenamingFile(null)} onRename={(newName) => handleRename(renamingFile, newName)} />)}
      {showNewFolderModal && (
        <NewFolderModal
          onClose={() => setShowNewFolderModal(false)}
          onCreate={handleCreateFolder}
        />
      )}
      {moveDialogIds && (
        <MoveModal
          files={files}
          idsToMove={moveDialogIds}
          initialFolderId={currentFolderId}
          onClose={() => setMoveDialogIds(null)}
          onConfirm={(destinationFolderId) => {
            performMove(moveDialogIds, destinationFolderId);
            setMoveDialogIds(null);
          }}
        />
      )}
      {contextMenu.visible && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          multiSelect={selectedIds.length > 1}
          targetFiles={files.filter(f => selectedIds.includes(f.id))}
          targetType={contextMenu.targetId ? (files.find(f => f.id === contextMenu.targetId)?.type === 'folder' ? 'folder' : 'file') : 'background'}
          onClose={() => setContextMenu(prev => ({ ...prev, visible: false }))}
          onAction={(a) => handleAction(a, contextMenu.targetId || undefined)}
          isTrashView={viewFilter === 'trash'}
        />
      )}
      <UploadStatus files={uploads} onClose={() => setUploads([])} />
      <footer className="h-10 border-t border-white/5 bg-zinc-900/60 backdrop-blur-xl px-6 flex items-center justify-between text-[10px] font-bold text-zinc-500 uppercase tracking-[0.15em] flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
            <span>{selectedIds.length} Selections</span>
          </div>
          {selectedIds.length === 1 && (
            <div className="hidden lg:flex items-center gap-3 text-zinc-600">
              <span>{files.find(f => f.id === selectedIds[0])?.size || 'System Folder'}</span>
              <span>•</span>
              <span>Updated {files.find(f => f.id === selectedIds[0])?.modified}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-zinc-600">Sync Status:</span>
            <span className="text-green-500">Encrypted & Online</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
