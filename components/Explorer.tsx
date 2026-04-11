import React, { useRef, useState, useEffect, useCallback } from 'react';
import { FileItem, FileType } from '../types';
import { Folder, FileText, Image as ImageIcon, Video, File, Star, ChevronDown } from 'lucide-react';

interface ExplorerProps {
  files: FileItem[];
  viewMode: 'grid' | 'list';
  selectedIds: string[];
  onSelect: (id: string, multi: boolean) => void;
  onOpen: (file: FileItem) => void;
  onContextMenu: (id: string, x: number, y: number) => void;
  onToggleStar: (id: string) => void;
}

// How many items to render in each batch when the user scrolls down.
// Keeping this low is the key to not crashing on huge folders.
const PAGE_SIZE = 60;

const FileIcon = ({ type }: { type: FileType }) => {
  const size = 24;
  switch (type) {
    case 'folder': return <Folder size={size} fill="#3b82f6" stroke="#3b82f6" className="opacity-90" />;
    case 'image':  return <ImageIcon size={size} className="text-pink-500" />;
    case 'video':  return <Video size={size} className="text-purple-500" />;
    case 'pdf':    return <FileText size={size} className="text-red-500" />;
    case 'gif':    return <ImageIcon size={size} className="text-orange-500" />;
    default:       return <File size={size} className="text-zinc-400" />;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// LazyGifThumbnail
// The previous StaticGifThumbnail ran `new Image()` the instant the component
// mounted — meaning every GIF in the folder started decoding simultaneously.
// This version wraps the whole thing in an IntersectionObserver and only starts
// decoding once the card is actually close to the viewport.
// ─────────────────────────────────────────────────────────────────────────────
const LazyGifThumbnail = ({ url }: { url: string }) => {
  const wrapperRef  = useRef<HTMLDivElement>(null);
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const [inView,  setInView]  = useState(false);
  const [loaded,  setLoaded]  = useState(false);
  const [error,   setError]   = useState(false);

  // Step 1: watch the wrapper div; flip `inView` once it enters the viewport.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect(); // load once, never re-trigger
        }
      },
      // Start loading 300 px before the card enters the screen so it feels instant.
      { rootMargin: '300px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Step 2: only after `inView` is true do we touch the network / disk.
  useEffect(() => {
    if (!inView || !url) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      // Draw only the first frame — the canvas won't animate.
      canvas.width  = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);
      setLoaded(true);
      // Let the browser GC the full GIF decode as soon as possible.
      img.src = '';
    };

    img.onerror = () => {
      if (!cancelled) setError(true);
    };

    img.src = url;

    return () => {
      cancelled = true;
      img.onload  = null;
      img.onerror = null;
      img.src = ''; // abort the request
    };
  }, [inView, url]);

  return (
    <div ref={wrapperRef} className="w-full h-full relative flex items-center justify-center">
      {/* Canvas is always in the DOM so the ref is ready when the image loads */}
      <canvas
        ref={canvasRef}
        className={`w-full h-full transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        style={{ objectFit: 'cover' }}
      />

      {/* Skeleton / error shown until the canvas is ready */}
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-zinc-900/60">
          {error
            ? <FileIcon type="gif" />
            : <ImageIcon size={20} className="text-zinc-700 animate-pulse" />
          }
        </div>
      )}

      {/* Small "GIF" badge so the user knows what kind of file this is */}
      {loaded && (
        <span className="absolute bottom-1.5 right-1.5 text-[9px] font-bold bg-black/60 text-orange-400 px-1.5 py-0.5 rounded-full tracking-widest pointer-events-none">
          GIF
        </span>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// LazyImage  (for regular image thumbnails — same IntersectionObserver trick)
// ─────────────────────────────────────────────────────────────────────────────
const LazyImage = ({ src, alt }: { src: string; alt: string }) => {
  const ref    = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setInView(true); observer.disconnect(); } },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full h-full">
      {inView
        ? <img src={src} alt={alt} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        : <div className="w-full h-full bg-zinc-800 animate-pulse" />
      }
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Explorer
// ─────────────────────────────────────────────────────────────────────────────
const Explorer: React.FC<ExplorerProps> = ({
  files, viewMode, selectedIds, onSelect, onOpen, onContextMenu, onToggleStar,
}) => {
  // Virtual windowing: start with PAGE_SIZE items, append more as the user
  // scrolls near the bottom sentinel div.
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Reset the visible count whenever the file list changes (folder navigation,
  // filter change, search, etc.) so we always start from the top.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [files]);

  // Watch the sentinel div at the bottom of the rendered list.
  // When it enters the viewport we append another PAGE_SIZE items.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount(prev => Math.min(prev + PAGE_SIZE, files.length));
        }
      },
      { rootMargin: '400px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [files.length]);

  const visibleFiles = files.slice(0, visibleCount);
  const hasMore      = visibleCount < files.length;

  if (files.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-600 py-24 space-y-4 animate-in fade-in duration-500">
        <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800/50 shadow-inner">
          <Folder size={44} className="opacity-10 text-white" />
        </div>
        <div className="text-center">
          <p className="text-base font-medium text-zinc-400">Nothing here yet</p>
          <p className="text-xs text-zinc-600 mt-1">Files you star or add will appear here.</p>
        </div>
      </div>
    );
  }

  // ── List view ──────────────────────────────────────────────────────────────
  if (viewMode === 'list') {
    return (
      <div className="w-full">
        <table className="w-full text-left text-sm border-separate border-spacing-0">
          <thead className="text-zinc-500 sticky top-0 bg-zinc-950/80 backdrop-blur z-10">
            <tr>
              <th className="w-10 py-3 px-4 border-b border-zinc-800" />
              <th className="font-medium py-3 px-4 border-b border-zinc-800">Name</th>
              <th className="font-medium py-3 px-4 border-b border-zinc-800">Size</th>
              <th className="font-medium py-3 px-4 border-b border-zinc-800">Modified</th>
            </tr>
          </thead>
          <tbody>
            {visibleFiles.map(file => (
              <tr
                key={file.id}
                data-file-id={file.id}
                onClick={(e) => { e.stopPropagation(); onSelect(file.id, e.metaKey || e.ctrlKey || e.shiftKey); }}
                onDoubleClick={(e) => { e.stopPropagation(); onOpen(file); }}
                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextMenu(file.id, e.clientX, e.clientY); }}
                className={`group cursor-pointer transition-all duration-150 ${selectedIds.includes(file.id) ? 'bg-blue-600/15' : 'hover:bg-white/5'}`}
              >
                <td className="py-2.5 px-4 text-center">
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleStar(file.id); }}
                    className={`transition-colors ${file.isStarred ? 'text-yellow-500 opacity-100' : 'text-zinc-700 opacity-0 group-hover:opacity-100 hover:text-zinc-400'}`}
                  >
                    <Star size={14} fill={file.isStarred ? 'currentColor' : 'none'} />
                  </button>
                </td>
                <td className="py-2.5 px-4 flex items-center gap-3">
                  <FileIcon type={file.type} />
                  <span className="truncate max-w-md font-medium">{file.name}</span>
                </td>
                <td className="py-2.5 px-4 text-zinc-500 font-mono text-[11px]">{file.size || '--'}</td>
                <td className="py-2.5 px-4 text-zinc-500 text-xs">{file.modified || '--'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Sentinel + load-more indicator for list view */}
        <div ref={sentinelRef} className="py-6 flex flex-col items-center gap-2">
          {hasMore && (
            <div className="flex items-center gap-2 text-xs text-zinc-600">
              <ChevronDown size={14} className="animate-bounce" />
              <span>Loading more… ({visibleCount} of {files.length})</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Grid view ──────────────────────────────────────────────────────────────
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
        {visibleFiles.map(file => (
          <div
            key={file.id}
            data-file-id={file.id}
            onClick={(e) => { e.stopPropagation(); onSelect(file.id, e.metaKey || e.ctrlKey || e.shiftKey); }}
            onDoubleClick={(e) => { e.stopPropagation(); onOpen(file); }}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContextMenu(file.id, e.clientX, e.clientY); }}
            className={`
              group flex flex-col items-center p-3 rounded-2xl border transition-all duration-300 cursor-pointer relative
              ${selectedIds.includes(file.id)
                ? 'bg-blue-600/15 border-blue-500/50 ring-1 ring-blue-500/30 shadow-2xl shadow-blue-500/10 scale-[1.02]'
                : 'border-transparent hover:bg-zinc-900/80 hover:border-zinc-800 hover:scale-[1.02] active:scale-95'
              }
            `}
          >
            {/* Thumbnail box */}
            <div className="relative w-full aspect-square mb-3 flex items-center justify-center bg-zinc-900/50 rounded-2xl overflow-hidden group-hover:shadow-2xl transition-all duration-500 ring-1 ring-white/5">

              {file.type === 'gif' ? (
                // ✅ Lazy: only decodes when near viewport
                <LazyGifThumbnail url={file.url || file.thumbnail || ''} />
              ) : file.thumbnail ? (
                // ✅ Lazy: only fetches when near viewport
                <LazyImage src={file.thumbnail} alt={file.name} />
              ) : (
                <div className="transform transition-transform duration-500 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]">
                  <FileIcon type={file.type} />
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={(e) => { e.stopPropagation(); onToggleStar(file.id); }}
                  className="absolute top-2 left-2 p-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:text-yellow-400 transition-colors"
                >
                  <Star size={14} fill={file.isStarred ? 'currentColor' : 'none'} className={file.isStarred ? 'text-yellow-500' : ''} />
                </button>
              </div>

              {file.type === 'video' && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-white/10 backdrop-blur-md p-2.5 rounded-full border border-white/20 opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100">
                    <Video size={18} className="text-white" />
                  </div>
                </div>
              )}
            </div>

            {/* File name */}
            <div className="flex flex-col items-center w-full min-h-[32px]">
              <span className={`
                text-[12px] text-center line-clamp-2 w-full px-1 break-all transition-colors font-medium leading-tight
                ${selectedIds.includes(file.id) ? 'text-blue-400' : 'text-zinc-300 group-hover:text-white'}
              `}>
                {file.name}
              </span>
            </div>

            {/* Selection indicator */}
            {selectedIds.includes(file.id) && (
              <div className="absolute top-2 right-2 w-4 h-4 bg-blue-500 rounded-full border-2 border-zinc-950 flex items-center justify-center animate-in zoom-in duration-200">
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
              </div>
            )}

            {/* Star badge */}
            {file.isStarred && !selectedIds.includes(file.id) && (
              <div className="absolute top-2 right-2 text-yellow-500 animate-in fade-in duration-300">
                <Star size={12} fill="currentColor" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Sentinel: IntersectionObserver watches this to trigger the next page */}
      <div ref={sentinelRef} className="mt-8 py-4 flex flex-col items-center gap-2">
        {hasMore && (
          <div className="flex items-center gap-2 text-xs text-zinc-600">
            <ChevronDown size={14} className="animate-bounce" />
            <span>Showing {visibleCount} of {files.length} items</span>
          </div>
        )}
      </div>
    </>
  );
};

export default Explorer;