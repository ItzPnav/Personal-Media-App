import React, { useMemo, useState } from 'react';
import { FileItem } from '../types';

interface MoveModalProps {
  files: FileItem[];
  idsToMove: string[];
  initialFolderId: string;
  onClose: () => void;
  onConfirm: (destinationFolderId: string) => void;
}

const MoveModal: React.FC<MoveModalProps> = ({
  files,
  idsToMove,
  initialFolderId,
  onClose,
  onConfirm,
}) => {
  const movingItems = useMemo(
    () => files.filter((f) => idsToMove.includes(f.id)),
    [files, idsToMove]
  );

  const blockedPaths = useMemo(
    () =>
      movingItems
        .filter((f) => f.type === 'folder' && f.path)
        .map((f) => f.path as string),
    [movingItems]
  );

  const [currentFolderId, setCurrentFolderId] = useState(
    initialFolderId || 'root'
  );

  const currentFolder = useMemo(() => {
    const folder =
      files.find((f) => f.id === currentFolderId && f.type === 'folder') ||
      files.find((f) => f.id === 'root' && f.type === 'folder') ||
      files.find((f) => f.type === 'folder');
    return folder!;
  }, [files, currentFolderId]);

  const breadcrumbs = useMemo(() => {
    const items: FileItem[] = [];
    let curr: FileItem | undefined = currentFolder;
    while (curr && curr.type === 'folder') {
      items.unshift(curr);
      curr = files.find((f) => f.id === curr?.parentId);
    }
    return items;
  }, [currentFolder, files]);

  const visibleFolders = useMemo(
    () =>
      files.filter((f) => {
        if (f.type !== 'folder' || f.isTrashed) return false;
        if (f.parentId !== currentFolder.id) return false;
        if (idsToMove.includes(f.id)) return false;
        if (blockedPaths.length && f.path) {
          return !blockedPaths.some(
            (p) => f.path === p || f.path.startsWith(p + '/')
          );
        }
        return true;
      }),
    [files, currentFolder.id, idsToMove, blockedPaths]
  );

  const handleConfirm = () => {
    onConfirm(currentFolder.id);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <header className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <span className="text-blue-500">📂</span>
            Move Items
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
          >
            ✖
          </button>
        </header>

        <div className="p-6">
          <p className="text-[11px] uppercase tracking-widest font-bold text-zinc-500 mb-2">
            Move to
          </p>
          <div className="mb-3 text-xs text-zinc-400 flex flex-wrap items-center gap-1">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.id}>
                {idx > 0 && <span className="text-zinc-600">/</span>}
                <button
                  type="button"
                  onClick={() => setCurrentFolderId(crumb.id)}
                  className={`hover:text-white transition-colors ${
                    crumb.id === currentFolder.id
                      ? 'text-white font-semibold'
                      : 'text-zinc-300'
                  }`}
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            ))}
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1 border border-zinc-800 rounded-xl bg-zinc-950/40 px-1 py-1">
            {visibleFolders.length === 0 ? (
              <p className="text-[11px] text-zinc-500 px-2 py-2">
                No subfolders here. You can still move items into{' '}
                <span className="text-zinc-200 font-medium">
                  {currentFolder.name}
                </span>
                .
              </p>
            ) : (
              visibleFolders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setCurrentFolderId(folder.id)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors bg-transparent text-zinc-300 hover:bg-zinc-800/70"
                >
                  <span className="truncate">{folder.name}</span>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wide">
                    Open
                  </span>
                </button>
              ))
            )}
          </div>

          <p className="mt-3 text-[11px] text-zinc-500">
            Moving{' '}
            <span className="font-semibold text-zinc-200">
              {idsToMove.length}
            </span>{' '}
            item{idsToMove.length > 1 ? 's' : ''} into{' '}
            <span className="font-semibold text-zinc-200">
              {currentFolder.name}
            </span>
            .
          </p>
        </div>

        <footer className="px-6 py-4 bg-zinc-950/50 border-t border-zinc-800 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-zinc-400 hover:text-white text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-400 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-500/20 active:scale-95"
          >
            Move Here
          </button>
        </footer>
      </div>
    </div>
  );
};

export default MoveModal;
