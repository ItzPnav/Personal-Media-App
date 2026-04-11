
import React from 'react';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

interface UploadStatusProps {
  files: { name: string; progress: number; status: 'uploading' | 'complete' | 'error' }[];
  onClose: () => void;
}

const UploadStatus: React.FC<UploadStatusProps> = ({ files, onClose }) => {
  if (files.length === 0) return null;

  return (
    <div className="fixed bottom-12 right-6 w-80 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-[70] animate-in slide-in-from-bottom-4">
      <header className="px-4 py-3 bg-zinc-800/50 border-b border-zinc-700 flex items-center justify-between">
        <h3 className="text-sm font-medium">Uploads ({files.length})</h3>
        <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
          <CheckCircle2 size={16} />
        </button>
      </header>
      <div className="max-h-60 overflow-y-auto p-4 space-y-4">
        {files.map((file, idx) => (
          <div key={idx} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="truncate flex-1 pr-4">{file.name}</span>
              {file.status === 'uploading' && <Loader2 size={12} className="animate-spin text-blue-500" />}
              {file.status === 'complete' && <CheckCircle2 size={12} className="text-green-500" />}
            </div>
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${file.status === 'complete' ? 'bg-green-500' : 'bg-blue-600'}`}
                style={{ width: `${file.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UploadStatus;
