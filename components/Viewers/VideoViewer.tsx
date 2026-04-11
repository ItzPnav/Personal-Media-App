
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, FastForward } from 'lucide-react';

interface VideoViewerProps {
  url: string;
  name: string;
}

const VideoViewer: React.FC<VideoViewerProps> = ({ url, name }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Preview State
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewTime, setPreviewTime] = useState(0);
  const [previewPos, setPreviewPos] = useState(0);
  const frameCache = useRef<Map<number, string>>(new Map());

  // Helper to format time as hh:mm:ss or mm:ss
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    const parts = [];
    if (h > 0) parts.push(h);
    parts.push(h > 0 ? m.toString().padStart(2, '0') : m);
    parts.push(s.toString().padStart(2, '0'));
    
    return parts.join(':');
  };

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      const newMuted = !isMuted;
      videoRef.current.muted = newMuted;
      setIsMuted(newMuted);
    }
  }, [isMuted]);

  const toggleFullscreen = useCallback(() => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.requestFullscreen();
      }
    }
  }, []);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const changeRate = () => {
    const rates = [1, 1.5, 2, 0.5];
    const nextRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    if (videoRef.current) {
      videoRef.current.playbackRate = nextRate;
      setPlaybackRate(nextRate);
    }
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'arrowright':
          if (videoRef.current) videoRef.current.currentTime += 5;
          break;
        case 'arrowleft':
          if (videoRef.current) videoRef.current.currentTime -= 5;
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, toggleMute, toggleFullscreen]);

  // Timeline Scrubbing Preview Logic
  const handleTimelineMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current || !duration) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const percentage = Math.max(0, Math.min(1, x / width));
    const targetTime = percentage * duration;

    setPreviewTime(targetTime);
    setPreviewPos(x);
    setPreviewVisible(true);

    updatePreviewFrame(targetTime);
  };

  const updatePreviewFrame = useCallback((time: number) => {
    const timeKey = Math.floor(time * 2) / 2; // Cache every 0.5s for performance
    
    if (frameCache.current.has(timeKey)) {
      const dataUrl = frameCache.current.get(timeKey);
      renderToCanvas(dataUrl!);
      return;
    }

    if (hiddenVideoRef.current) {
      hiddenVideoRef.current.currentTime = time;
    }
  }, []);

  const renderToCanvas = (dataUrl: string) => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = dataUrl;
  };

  const handleTimelineKeyDown = (e: React.KeyboardEvent) => {
    if (!videoRef.current || !duration) return;
    const step = 5; // seconds
    if (e.key === 'ArrowRight') {
      videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + step);
    } else if (e.key === 'ArrowLeft') {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - step);
    } else if (e.key === 'Home') {
      videoRef.current.currentTime = 0;
    } else if (e.key === 'End') {
      videoRef.current.currentTime = duration;
    }
  };

  // Handle hidden video seeked to capture frame
  useEffect(() => {
    const hv = hiddenVideoRef.current;
    if (!hv) return;

    const onSeeked = () => {
      const canvas = previewCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx || !hv.videoWidth) return;

      // Draw current frame to preview canvas
      ctx.drawImage(hv, 0, 0, canvas.width, canvas.height);
      
      // Store in cache
      const timeKey = Math.floor(hv.currentTime * 2) / 2;
      frameCache.current.set(timeKey, canvas.toDataURL('image/jpeg', 0.6));
      console.debug(`[ScrubPreview] Extracted frame at ${hv.currentTime.toFixed(2)}s`);
    };

    hv.addEventListener('seeked', onSeeked);
    return () => hv.removeEventListener('seeked', onSeeked);
  }, []);

  return (
    <div 
      className="w-full max-w-5xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl relative group border border-zinc-800"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Hidden element for preview frame extraction */}
      <video 
        ref={hiddenVideoRef}
        src={url}
        className="hidden"
        muted
        preload="auto"
        aria-hidden="true"
      />

      <video 
        ref={videoRef}
        src={url}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onClick={togglePlay}
        className="w-full h-full cursor-pointer focus:outline-none"
        playsInline
        aria-label={name}
      />

      {/* Playback Overlay Controls */}
      <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/95 via-black/60 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 focus-within:translate-y-0">
        
        {/* Custom Timeline Container */}
        <div className="relative mb-6 group/timeline">
          {/* Preview Box */}
          <div 
            className={`absolute bottom-full mb-4 -translate-x-1/2 pointer-events-none transition-all duration-200 ease-out ${previewVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-2'}`}
            style={{ left: `${previewPos}px` }}
            aria-hidden="true"
          >
            <div className="bg-zinc-900/80 backdrop-blur-2xl border border-white/10 rounded-lg overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.5)] w-40 aspect-video ring-1 ring-white/5">
              <canvas 
                ref={previewCanvasRef} 
                width="160" 
                height="90" 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/60 backdrop-blur-md rounded text-[10px] font-mono font-bold text-white/90">
                {formatTime(previewTime)}
              </div>
            </div>
            {/* Tooltip Arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-zinc-900/80 mt-[-1px]" />
          </div>

          {/* Actual Interactive Timeline */}
          <div 
            ref={timelineRef}
            role="slider"
            tabIndex={0}
            aria-label="Video timeline"
            aria-valuemin={0}
            aria-valuemax={duration}
            aria-valuenow={currentTime}
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            onKeyDown={handleTimelineKeyDown}
            className="h-1.5 w-full bg-zinc-800/60 rounded-full cursor-pointer relative overflow-visible flex items-center focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            onMouseMove={handleTimelineMouseMove}
            onMouseLeave={() => setPreviewVisible(false)}
            onClick={(e) => {
              if (timelineRef.current && videoRef.current) {
                const rect = timelineRef.current.getBoundingClientRect();
                const p = (e.clientX - rect.left) / rect.width;
                videoRef.current.currentTime = p * duration;
              }
            }}
          >
            {/* Progress Track */}
            <div 
              className="absolute left-0 top-0 h-full bg-blue-600 rounded-full shadow-[0_0_12px_rgba(59,130,246,0.5)] transition-all duration-100 pointer-events-none"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
            {/* Hover Indicator */}
            <div 
              className="absolute top-0 bottom-0 w-px bg-white/20 opacity-0 group-hover/timeline:opacity-100 pointer-events-none"
              style={{ left: `${previewPos}px` }}
            />
            {/* Current Time Handle */}
            <div 
              className="absolute w-4 h-4 bg-white rounded-full shadow-lg border-2 border-blue-600 -translate-x-1/2 opacity-0 group-hover/timeline:opacity-100 group-focus/timeline:opacity-100 transition-opacity"
              style={{ left: `${(currentTime / duration) * 100}%` }}
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={(e) => { e.stopPropagation(); togglePlay(); }} 
              className="text-white hover:text-blue-500 transition-all active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full p-1"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} />}
            </button>
            <div className="flex items-center gap-3 group/volume">
              <button 
                onClick={(e) => { e.stopPropagation(); toggleMute(); }} 
                className="text-zinc-400 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg p-1"
                aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
              >
                {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <div className="w-0 group-hover/volume:w-20 group-focus-within/volume:w-20 overflow-hidden transition-all duration-300 flex items-center">
                <input 
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    if (videoRef.current) {
                      videoRef.current.volume = v;
                      videoRef.current.muted = v === 0;
                    }
                    if (v > 0) setIsMuted(false);
                  }}
                  className="w-20 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-white focus:outline-none focus-visible:ring-1 focus-visible:ring-white"
                  aria-label="Volume level"
                />
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={(e) => { e.stopPropagation(); changeRate(); }}
              className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-black text-white transition-all border border-white/5 active:scale-95 flex items-center gap-1.5 uppercase tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label={`Playback speed: ${playbackRate}x`}
            >
              <FastForward size={12} />
              {playbackRate}x
            </button>
            <span 
              className="text-xs font-mono font-bold text-zinc-400 min-w-[120px] text-center tracking-tight"
              aria-live="polite"
              aria-atomic="true"
            >
              {formatTime(currentTime)} <span className="text-zinc-600 mx-1" aria-hidden="true">/</span> {formatTime(duration)}
            </span>
            <button 
              className="text-zinc-400 hover:text-white transition-all active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg p-1"
              onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
              aria-label="Toggle Fullscreen"
            >
              <Maximize size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoViewer;
