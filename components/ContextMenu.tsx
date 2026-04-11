
import React, { useEffect, useRef, useState } from 'react';
import { 
  ExternalLink, 
  Edit2, 
  Trash2, 
  Copy, 
  Info, 
  Download, 
  ChevronRight, 
  Lock, 
  MapPin, 
  PlusSquare, 
  Star, 
  FolderInput,
  RotateCcw,
  XCircle
} from 'lucide-react';
import { FileItem } from '../types';

interface MenuAction {
  label: string;
  icon: any;
  action?: string;
  danger?: boolean;
  disabled?: boolean;
  submenu?: MenuAction[];
}

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onAction: (action: string) => void;
  targetType: 'file' | 'folder' | 'background';
  targetFiles: FileItem[];
  multiSelect?: boolean;
  isTrashView?: boolean;
}

const MenuItemComponent: React.FC<{ 
  item: MenuAction; 
  onAction: (action: string) => void; 
  onClose: () => void;
}> = ({ item, onAction, onClose }) => {
  const [showSubmenu, setShowSubmenu] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setShowSubmenu(true);
  };

  const handleMouseLeave = () => {
    // Small delay to allow moving mouse across the gap to the submenu
    timeoutRef.current = window.setTimeout(() => {
      setShowSubmenu(false);
    }, 200);
  };

  const Icon = item.icon;

  if (item.submenu) {
    return (
      <div 
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={`
            w-full flex items-center justify-between px-3 py-2 text-[13px] transition-colors duration-200 cursor-default
            ${item.disabled ? 'opacity-40 grayscale cursor-not-allowed' : ''}
            ${!item.disabled && (showSubmenu ? 'bg-white/10 text-white' : 'text-zinc-300 hover:bg-white/10 hover:text-white')}
          `}
        >
          <div className="flex items-center gap-3">
            <div className={`p-1 rounded-md transition-colors ${showSubmenu ? 'bg-white/10' : 'bg-white/5'}`}>
              <Icon size={14} />
            </div>
            <span className="font-medium">{item.label}</span>
          </div>
          <ChevronRight 
            size={12} 
            className={`transition-transform duration-200 ${showSubmenu ? 'translate-x-0.5 text-white' : 'text-zinc-500'}`} 
          />
        </div>

        {showSubmenu && !item.disabled && (
          <div className="absolute left-[calc(100%-4px)] top-[-4px] z-[110] pl-1">
             <div className="w-52 bg-zinc-900/90 backdrop-blur-2xl border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] py-1 animate-in fade-in slide-in-from-left-2 duration-200 ring-1 ring-black/50">
              {item.submenu.map((sub, idx) => (
                <MenuItemComponent key={idx} item={sub} onAction={onAction} onClose={onClose} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      disabled={item.disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (item.action) {
          onAction(item.action);
          onClose();
        }
      }}
      className={`
        w-full flex items-center gap-3 px-3 py-2 text-[13px] transition-all duration-200
        ${item.disabled ? 'opacity-30 grayscale cursor-not-allowed' : ''}
        ${item.danger 
          ? 'text-red-400 hover:bg-red-500/20' 
          : 'text-zinc-300 hover:bg-white/10 hover:text-white hover:translate-x-0.5'}
      `}
    >
      <div className={`p-1 rounded-md transition-colors ${item.danger ? 'bg-red-500/10' : 'bg-white/5 group-hover:bg-white/10'}`}>
        <Icon size={14} />
      </div>
      <span className="font-medium">{item.label}</span>
    </button>
  );
};

const ContextMenu: React.FC<ContextMenuProps> = ({ 
  x, y, onClose, onAction, targetType, targetFiles, multiSelect, isTrashView 
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (targetType === 'background') {
    return (
      <div 
        ref={menuRef}
        className="fixed z-[100] w-52 bg-zinc-900/75 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.7)] py-1 animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/50"
        style={{ left: Math.min(x, window.innerWidth - 220), top: Math.min(y, window.innerHeight - 150) }}
      >
        <MenuItemComponent item={{ label: 'Paste', icon: Copy, action: 'paste' }} onAction={onAction} onClose={onClose} />
        <div className="h-px bg-white/5 my-1 mx-2" />
        <MenuItemComponent item={{ label: 'New Folder', icon: PlusSquare, action: 'newFolder' }} onAction={onAction} onClose={onClose} />
      </div>
    );
  }

  const file = targetFiles[0];
  const isStarred = targetFiles.every(f => f.isStarred);

  const menuConfig: MenuAction[] = isTrashView 
    ? [
        { label: 'Restore', icon: RotateCcw, action: 'restore' },
        { label: 'Delete Forever', icon: XCircle, action: 'permanentDelete', danger: true },
      ]
    : [
        { label: 'Open', icon: ExternalLink, action: 'open', disabled: multiSelect },
        { label: 'Download', icon: Download, action: 'download' },
        { label: 'Rename', icon: Edit2, action: 'rename', disabled: multiSelect },
        { label: 'Make A Copy', icon: Copy, action: 'duplicate' },
        { 
          label: 'File Information', 
          icon: Info, 
          submenu: [
            { label: 'Details', icon: Info, action: 'info', disabled: multiSelect },
            { label: 'Lock', icon: Lock, action: 'lock', disabled: true },
            { label: 'Show File Location', icon: MapPin, action: 'location', disabled: multiSelect },
          ] 
        },
        { 
          label: 'Organize', 
          icon: PlusSquare, 
          submenu: [
            { label: 'Add Shortcut', icon: PlusSquare, action: 'shortcut', disabled: true },
            { label: isStarred ? 'Remove Starred' : 'Add To Starred', icon: Star, action: 'star' },
            { label: 'Move', icon: FolderInput, action: 'move' },
          ]
        },
        { label: 'Move To Trash', icon: Trash2, action: 'delete', danger: true },
      ];

  const renderHeader = () => {
    return (
      <div className="px-4 py-3 border-b border-white/10 mb-1 bg-white/[0.03] rounded-t-2xl">
        <p className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em] opacity-80">
          {multiSelect ? 'MULTIPLE SELECTION' : (targetType === 'folder' ? 'FOLDER' : 'FILE')}
        </p>
        <p className="text-[13px] font-bold text-white truncate mt-1 uppercase tracking-wide">
          {multiSelect ? `${targetFiles.length} ITEMS` : file.name}
        </p>
        {!multiSelect && (
          <p className="text-[10px] text-zinc-500 truncate mt-1 font-medium opacity-60">
            {file.path || '/root'}
          </p>
        )}
      </div>
    );
  };

  return (
    <div 
      ref={menuRef}
      className="fixed z-[100] w-64 bg-zinc-900/75 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.7)] py-1 animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/50"
      style={{ left: Math.min(x, window.innerWidth - 260), top: Math.min(y, window.innerHeight - 450) }}
    >
      {renderHeader()}
      <div className="py-1">
        {menuConfig.map((item, idx) => (
          <MenuItemComponent key={idx} item={item} onAction={onAction} onClose={onClose} />
        ))}
      </div>
    </div>
  );
};

export default ContextMenu;
