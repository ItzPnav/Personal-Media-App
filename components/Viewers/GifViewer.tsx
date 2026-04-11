
import React from 'react';

interface GifViewerProps {
  url: string;
  name: string;
}

const GifViewer: React.FC<GifViewerProps> = ({ url, name }) => {
  return (
    <div className="flex flex-col items-center gap-6 cursor-default" onClick={(e) => e.stopPropagation()}>
      <div className="relative group">
        <img 
          src={url} 
          alt={name} 
          className="max-w-full max-h-[70vh] rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/5"
        />
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md px-2 py-1 rounded text-[10px] uppercase tracking-widest text-white/70">
          GIF Loop
        </div>
      </div>
      <div className="bg-zinc-900 border border-zinc-800 px-6 py-4 rounded-2xl max-w-md text-center">
        <h3 className="text-sm font-medium mb-1">{name}</h3>
        <p className="text-xs text-zinc-500">Auto-playing animated media</p>
      </div>
    </div>
  );
};

export default GifViewer;
