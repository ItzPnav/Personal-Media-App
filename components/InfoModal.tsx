
import React from 'react';
import { FileItem } from '../types';
import { X, Calendar, User, HardDrive, Maximize2, Hash, FileCode } from 'lucide-react';

interface InfoModalProps {
  file: FileItem;
  onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ file, onClose }) => {
  const metadata = [
    { label: 'Name', value: file.name, icon: FileCode },
    { label: 'Type', value: file.type.toUpperCase(), icon: Hash },
    { label: 'Size', value: file.size || 'Unknown', icon: HardDrive },
    { label: 'Path', value: file.path, icon: HardDrive },
    ...(file.fsPath ? [{ label: 'Location', value: file.fsPath, icon: HardDrive }] : []),
    { label: 'Modified', value: file.modified || 'Unknown', icon: Calendar },
    { label: 'Owner', value: file.owner || 'You', icon: User },
    ...(file.dimensions ? [{ label: 'Dimensions', value: file.dimensions, icon: Maximize2 }] : []),
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <header className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            File Information
          </h2>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
          >
            <X size={20} />
          </button>
        </header>
        
        <div className="p-6 space-y-5">
          {metadata.map((item, idx) => (
            <div key={idx} className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-zinc-800/50 border border-zinc-700/30 flex items-center justify-center flex-shrink-0">
                <item.icon size={18} className="text-zinc-400" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-500">
                  {item.label}
                </span>
                <span className="text-sm text-zinc-200 truncate font-medium">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <footer className="px-6 py-4 bg-zinc-950/50 border-t border-zinc-800 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Close
          </button>
        </footer>
      </div>
    </div>
  );
};

export default InfoModal;
