
import React, { useRef, useEffect, useState } from 'react';
import { FileItem } from '../types';
import { Video, Star, MoreVertical, Play, Pause, MapPin } from 'lucide-react';

interface ReelCardProps {
  video: FileItem;
  isActive: boolean;
  onToggleStar: (id: string) => void;
  onContextMenu: (id: string, x: number, y: number) => void;
}

const ReelCard: React.FC<ReelCardProps> = ({ video, isActive, onToggleStar, onContextMenu }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const clickTimerRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlayPauseAnim, setShowPlayPauseAnim] = useState<'play' | 'pause' | null>(null);

  useEffect(() => {
    if (isActive) {
      videoRef.current?.play().catch(() => {
        // Autoplay might be blocked by browser until interaction
      });
      setIsPlaying(true);
    } else {
      videoRef.current?.pause();
      setIsPlaying(false);
    }
  }, [isActive]);

  const togglePlay = () => {
    if (videoRef.current) {
      console.debug(`[Reels] Single click detected. Toggling playback for: ${video.name}`);
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
        setShowPlayPauseAnim('play');
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
        setShowPlayPauseAnim('pause');
      }
      setTimeout(() => setShowPlayPauseAnim(null), 500);
    }
  };

  const handleInteraction = (e: React.MouseEvent) => {
    // Single-click vs Double-click conflict resolution
    // If a timer exists, it means this is the second click within the window
    if (clickTimerRef.current) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      
      // Execute Double Click logic
      console.debug(`[Reels] Double click detected. Starring: ${video.name}`);
      onToggleStar(video.id);
    } else {
      // Start timer for single click
      clickTimerRef.current = window.setTimeout(() => {
        togglePlay();
        clickTimerRef.current = null;
      }, 250); // 250ms is standard for double-click detection
    }
  };

  return (
    <div 
      className="relative w-full h-[85vh] md:h-[90vh] bg-black rounded-3xl overflow-hidden shadow-2xl group flex items-center justify-center border border-white/5"
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu(video.id, e.clientX, e.clientY);
      }}
      onClick={handleInteraction}
    >
      <video
        ref={videoRef}
        src={video.url}
        className="w-full h-full object-contain pointer-events-none"
        loop
        muted={false}
        playsInline
      />

      {/* Play/Pause Animation Overlay */}
      {showPlayPauseAnim && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="bg-black/40 backdrop-blur-xl p-8 rounded-full border border-white/20 animate-ping">
            {showPlayPauseAnim === 'play' ? <Play size={48} fill="white" /> : <Pause size={48} fill="white" />}
          </div>
        </div>
      )}

      {/* Info Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none flex flex-col gap-4">
        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-2 max-w-[80%]">
             <h3 className="text-xl font-bold text-white tracking-tight drop-shadow-lg">{video.name}</h3>
             <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold bg-blue-600/20 text-blue-400 border border-blue-500/20 px-2 py-1 rounded-full backdrop-blur-md">
                   <Video size={12} />
                   {video.size || 'Video'}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold bg-white/5 text-zinc-400 border border-white/5 px-2 py-1 rounded-full backdrop-blur-md">
                   <MapPin size={12} />
                   {video.path}
                </span>
             </div>
          </div>
          <div className="flex flex-col gap-4 pointer-events-auto">
             <button 
                onClick={(e) => { 
                  e.stopPropagation(); 
                  // Clicking the star button directly should not trigger video play/pause
                  onToggleStar(video.id); 
                }}
                className={`p-3 rounded-full backdrop-blur-2xl border transition-all ${video.isStarred ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-500' : 'bg-black/20 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'}`}
             >
                <Star size={24} fill={video.isStarred ? 'currentColor' : 'none'} />
             </button>
             <button 
                onClick={(e) => { 
                    e.stopPropagation(); 
                    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                    onContextMenu(video.id, rect.left, rect.top); 
                }}
                className="p-3 rounded-full backdrop-blur-2xl bg-black/20 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all"
             >
                <MoreVertical size={24} />
             </button>
          </div>
        </div>
      </div>

      {/* Interaction Hint */}
      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-[10px] uppercase font-bold tracking-widest text-white/60 pointer-events-none">
        Click to toggle pause • Double click to favorite
      </div>
    </div>
  );
};

interface ReelsViewProps {
  videos: FileItem[];
  onToggleStar: (id: string) => void;
  onContextMenu: (id: string, x: number, y: number) => void;
}

const ReelsView: React.FC<ReelsViewProps> = ({ videos, onToggleStar, onContextMenu }) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.getAttribute('data-id'));
          }
        });
      },
      { threshold: 0.6 }
    );

    const cards = containerRef.current?.querySelectorAll('[data-reel-card]');
    cards?.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [videos]);

  if (videos.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-600 py-24 space-y-4 animate-in fade-in duration-500">
        <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800/50 shadow-inner">
          <Video size={44} className="opacity-10 text-white" />
        </div>
        <div className="text-center">
          <p className="text-base font-medium text-zinc-400">No Videos Found</p>
          <p className="text-xs text-zinc-600 mt-1">Upload some videos to see them in your reels feed.</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="flex flex-col items-center gap-12 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto"
    >
      <div className="w-full text-center py-10">
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic flex items-center justify-center gap-4">
          <span className="text-pink-500">Omni</span>View Reels
        </h1>
        <p className="text-zinc-500 text-sm mt-2 font-medium tracking-wide">Scroll down for your continuous video feed</p>
      </div>

      {videos.map((video) => (
        <div key={video.id} data-reel-card data-id={video.id} className="w-full flex justify-center">
          <ReelCard 
            video={video} 
            isActive={activeId === video.id} 
            onToggleStar={onToggleStar}
            onContextMenu={onContextMenu}
          />
        </div>
      ))}

      <div className="h-40 flex items-center justify-center">
         <span className="text-xs font-bold text-zinc-700 uppercase tracking-[0.4em]">End of feed</span>
      </div>
    </div>
  );
};

export default ReelsView;
