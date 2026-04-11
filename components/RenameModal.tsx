
import React, { useState, useEffect, useRef } from 'react';
import { FileItem } from '../types';
import { X, Edit3 } from 'lucide-react';

interface RenameModalProps {
  file: FileItem;
  onClose: () => void;
  onRename: (newName: string) => void;
}

const RenameModal: React.FC<RenameModalProps> = ({ file, onClose, onRename }) => {
  const [name, setName] = useState(file.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      // Intelligent selection: pre-select only the name part (before extension) for files
      const lastDotIndex = file.name.lastIndexOf('.');
      if (file.type !== 'folder' && lastDotIndex > 0) {
        inputRef.current.setSelectionRange(0, lastDotIndex);
      } else {
        inputRef.current.select();
      }
    }
  }, [file]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = name.trim();
    if (trimmed && trimmed !== file.name) {
      onRename(trimmed);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      <form 
        onSubmit={handleSubmit}
        className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
      >
        <header className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Edit3 size={18} className="text-blue-500" />
            Rename {file.type === 'folder' ? 'Folder' : 'File'}
          </h2>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
          >
            <X size={20} />
          </button>
        </header>
        
        <div className="p-6">
          <label className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-2 block">
            New Name
          </label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all text-white placeholder:text-zinc-700"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
            }}
          />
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
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-500/20 active:scale-95"
          >
            Rename
          </button>
        </footer>
      </form>
    </div>
  );
};

export default RenameModal;
