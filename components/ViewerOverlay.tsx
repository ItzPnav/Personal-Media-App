
import React, { useState } from 'react';
import { FileItem } from '../types';
import { X, Maximize2, Minimize2, Download, Info, Share2 } from 'lucide-react';
import ImageViewer from './Viewers/ImageViewer';
import VideoViewer from './Viewers/VideoViewer';
import PdfViewer from './Viewers/PdfViewer';
import GifViewer from './Viewers/GifViewer';
import InfoModal from './InfoModal';

interface ViewerOverlayProps {
  file: FileItem;
  onClose: () => void;
}

const ViewerOverlay: React.FC<ViewerOverlayProps> = ({ file, onClose }) => {
  const [showInfo, setShowInfo] = useState(false);

  const handleDownload = () => {
    if (!file.url) return;
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderViewer = () => {
    switch (file.type) {
      case 'image': return <ImageViewer url={file.url || ''} name={file.name} />;
      case 'video': return <VideoViewer url={file.url || ''} name={file.name} />;
      case 'pdf': return <PdfViewer url={file.url || ''} name={file.name} />;
      case 'gif': return <GifViewer url={file.url || ''} name={file.name} />;
      default: return (
        <div className="flex flex-col items-center justify-center text-zinc-500" onClick={(e) => e.stopPropagation()}>
          <p>No viewer available for this file type.</p>
          <button 
            onClick={handleDownload}
            className="mt-4 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700"
          >
            Download Instead
          </button>
        </div>
      );
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col bg-black/95 animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Viewer Header */}
      <header 
        className="h-14 flex items-center justify-between px-4 border-b border-zinc-800/50 bg-zinc-900/30 backdrop-blur-md relative z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{file.name}</span>
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{file.type}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              if (navigator.share) {
                navigator.share({ title: file.name, url: file.url }).catch(() => {});
              } else {
                navigator.clipboard.writeText(file.url || '');
                alert('Link copied to clipboard');
              }
            }}
          >
            <Share2 size={18} />
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handleDownload();
            }}
            className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
          >
            <Download size={18} />
          </button>
          <div className="w-px h-6 bg-zinc-800 mx-2" />
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setShowInfo(true);
            }}
            className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
          >
            <Info size={18} />
          </button>
        </div>
      </header>

      {/* Main Viewer Area */}
      <main 
        className="flex-1 relative overflow-hidden flex items-center justify-center p-4 cursor-zoom-out"
        onClick={onClose}
      >
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          {renderViewer()}
        </div>
      </main>

      {/* Info Modal */}
      {showInfo && (
        <InfoModal 
          file={file} 
          onClose={() => setShowInfo(false)} 
        />
      )}
    </div>
  );
};

export default ViewerOverlay;
