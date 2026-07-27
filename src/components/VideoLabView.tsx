import React, { useState, useRef } from 'react';
import { useScrollVideoSync } from '../hooks/useScrollVideoSync';
import { SyncSettings, EventLogEntry } from '../types';
import { ScrubberBar } from './ScrubberBar';
import { DebugHud } from './DebugHud';
import { EventLogPanel } from './EventLogPanel';
import { SyntheticCanvasPlayer } from './SyntheticCanvasPlayer';
import { Upload, Link as LinkIcon, RefreshCw, AlertCircle, Sliders } from 'lucide-react';

interface VideoLabViewProps {
  settings: SyncSettings;
  updateSettings: (newSettings: Partial<SyncSettings>) => void;
  logs: EventLogEntry[];
  onEventLog: (log: Omit<EventLogEntry, 'id' | 'timestamp'>) => void;
  onClearLogs: () => void;
}

export const VideoLabView: React.FC<VideoLabViewProps> = ({
  settings,
  updateSettings,
  logs,
  onEventLog,
  onClearLogs,
}) => {
  const [customUrl, setCustomUrl] = useState<string>(
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
  );
  const [videoUrl, setVideoUrl] = useState<string>(
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
  );
  const [videoTitle, setVideoTitle] = useState<string>('Custom Stream Analysis');
  const [useSynthetic, setUseSynthetic] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const { stats, isLoading, hasError, errorMessage, seekToPercent } = useScrollVideoSync({
    containerRef,
    videoRef,
    settings,
    onEventLog,
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      setVideoUrl(localUrl);
      setVideoTitle(file.name);
      onEventLog({
        type: 'config',
        message: `Local video file loaded: ${file.name}`,
        detail: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (customUrl.trim()) {
      setVideoUrl(customUrl.trim());
      setVideoTitle('Remote Custom MP4 Stream');
      onEventLog({
        type: 'config',
        message: 'Updated video URL source',
        detail: customUrl.trim(),
      });
    }
  };

  const handleStepFrame = (delta: number) => {
    const video = videoRef.current;
    if (video) {
      const nextTime = Math.max(0, Math.min(video.duration || 10, video.currentTime + delta));
      const pct = nextTime / (video.duration || 10);
      seekToPercent(pct);
    }
  };

  const handleResetToStart = () => {
    seekToPercent(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      
      {/* Intro Header */}
      <div className="bg-[#0F0F0F] border-2 border-white/20 p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="max-w-3xl space-y-3 font-mono">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white text-black text-[10px] font-bold uppercase tracking-widest">
            <Sliders className="w-3.5 h-3.5" />
            <span>02 / DEVELOPER LAB</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white font-sans">
            CUSTOM VIDEO TESTER & DIAGNOSTICS
          </h2>
          <p className="text-xs text-white/60 leading-relaxed font-sans">
            Test any HTML5 compatible MP4 video, upload local video files, tweak scroll sensitivity, observe event throttling, and inspect frame seeking performance in real time.
          </p>
        </div>

        {/* Input Form & Local Upload Controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
          <form onSubmit={handleApplyUrl} className="md:col-span-2 flex items-center space-x-2">
            <div className="relative flex-1">
              <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="PASTE MP4 VIDEO URL (https://...)"
                className="w-full bg-black border border-white/20 pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#4A90E2] font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 bg-white text-black hover:bg-white/90 text-xs font-bold uppercase tracking-wider transition shrink-0"
            >
              LOAD URL
            </button>
          </form>

          {/* Upload Button */}
          <label className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-black hover:bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition">
            <Upload className="w-4 h-4 text-[#4A90E2]" />
            <span>UPLOAD LOCAL MP4</span>
            <input type="file" accept="video/mp4,video/webm" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* Grid Layout: Video Stage + Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Scroll Stage (2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          
          <div
            ref={containerRef}
            style={{ height: `${settings.containerHeightVh}vh` }}
            className="relative w-full"
          >
            <div className="sticky top-28 h-[65vh] bg-[#050505] border-2 border-white/20 shadow-2xl relative flex items-center justify-center">
              
              {!useSynthetic ? (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  playsInline
                  muted
                  preload="auto"
                  className="w-full h-full object-cover"
                />
              ) : (
                <SyntheticCanvasPlayer
                  currentTime={stats.actualTime}
                  duration={videoRef.current?.duration || 10}
                  title={videoTitle}
                  badgeText="LAB CANVAS"
                />
              )}

              {/* Loader */}
              {isLoading && !useSynthetic && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-2 z-20 font-mono">
                  <RefreshCw className="w-8 h-8 text-[#4A90E2] animate-spin" />
                  <span className="text-xs text-white font-bold uppercase tracking-widest">LOADING MEDIA SOURCE...</span>
                </div>
              )}

              {/* Error */}
              {hasError && !useSynthetic && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-6 text-center space-y-3 z-20 font-mono">
                  <AlertCircle className="w-10 h-10 text-rose-400" />
                  <span className="text-sm font-bold uppercase tracking-wider text-white">FAILED TO RENDER VIDEO</span>
                  <span className="text-xs text-white/50 max-w-sm">{errorMessage}</span>
                  <button
                    onClick={() => setUseSynthetic(true)}
                    className="px-4 py-2 bg-white text-black uppercase font-bold text-xs"
                  >
                    CANVAS FALLBACK
                  </button>
                </div>
              )}

            </div>

            <div className="mt-4">
              <ScrubberBar
                stats={stats}
                duration={videoRef.current?.duration || 10}
                onSeekPercent={seekToPercent}
                onStepFrame={handleStepFrame}
                onResetToStart={handleResetToStart}
                useSynthetic={useSynthetic}
                setUseSynthetic={setUseSynthetic}
              />
            </div>
          </div>

        </div>

        {/* Sidebar Controls & Event Log Panel */}
        <div className="space-y-6">
          <DebugHud
            stats={stats}
            settings={settings}
            updateSettings={updateSettings}
          />

          <EventLogPanel
            logs={logs}
            onClear={onClearLogs}
          />
        </div>

      </div>

    </div>
  );
};

