
import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize, Minimize } from 'lucide-react';

interface ImageViewerProps {
  url: string;
  name: string;
}

const ImageViewer: React.FC<ImageViewerProps> = ({ url, name }) => {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  // Sync state with actual browser fullscreen state (handles 'Esc' key)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isCurrentlyFullscreen);
      if (!isCurrentlyFullscreen) {
        setShowControls(true);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const handleMouseMove = () => {
    if (!isFullscreen) return;
    
    setShowControls(true);
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    
    timeoutRef.current = window.setTimeout(() => {
      if (isFullscreen) {
        setShowControls(false);
      }
    }, 2500);
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`w-full h-full flex flex-col items-center justify-center group relative overflow-hidden selection:bg-none ${isFullscreen ? 'cursor-none bg-black' : 'bg-transparent cursor-zoom-out'}`}
      style={{ cursor: isFullscreen && !showControls ? 'none' : undefined }}
    >
      <div 
        className="relative transition-transform duration-300 ease-out will-change-transform cursor-default"
        style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
        onClick={(e) => e.stopPropagation()}
      >
        <img 
          src={url} 
          alt={name} 
          className={`shadow-2xl rounded-sm object-contain transition-all duration-300 ${isFullscreen ? 'max-h-screen max-w-screen' : 'max-w-full max-h-[80vh]'}`}
          draggable={false}
        />
      </div>

      {/* Controls Overlay */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className={`
          absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-zinc-900/80 backdrop-blur-xl px-6 py-3 rounded-full border border-zinc-700/50 transition-all duration-500 cursor-default
          ${(showControls && (isFullscreen || !isFullscreen)) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
          ${!isFullscreen ? 'group-hover:opacity-100' : ''}
        `}
      >
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setScale(s => Math.max(0.25, s - 0.25))} 
            className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
            title="Zoom Out"
          >
            <ZoomOut size={18}/>
          </button>
          <span className="text-[11px] font-mono font-bold w-12 text-center text-zinc-300 select-none">
            {Math.round(scale * 100)}%
          </span>
          <button 
            onClick={() => setScale(s => Math.min(5, s + 0.25))} 
            className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
            title="Zoom In"
          >
            <ZoomIn size={18}/>
          </button>
        </div>

        <div className="w-px h-6 bg-zinc-700/50" />

        <button 
          onClick={() => setRotation(r => r + 90)} 
          className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
          title="Rotate 90°"
        >
          <RotateCcw size={18}/>
        </button>

        <button 
          onClick={() => { setScale(1); setRotation(0); }} 
          className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors text-[10px] font-bold uppercase tracking-tighter"
          title="Reset View"
        >
          Reset
        </button>

        <div className="w-px h-6 bg-zinc-700/50" />

        <button 
          onClick={toggleFullscreen}
          className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
      
      {/* Fullscreen Tooltip Hint */}
      {isFullscreen && showControls && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full text-[10px] font-medium text-zinc-400 border border-white/5 animate-in fade-in slide-in-from-top-2 duration-500">
          Press <span className="text-white bg-white/10 px-1.5 py-0.5 rounded border border-white/10 mx-1">ESC</span> to exit fullscreen
        </div>
      )}
    </div>
  );
};

export default ImageViewer;
