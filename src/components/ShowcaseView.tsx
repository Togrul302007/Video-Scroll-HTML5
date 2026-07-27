import React, { useRef, useState } from 'react';
import { PRESET_VIDEO_SAMPLES } from '../data/videoSamples';
import { useScrollVideoSync } from '../hooks/useScrollVideoSync';
import { SyncSettings, EventLogEntry } from '../types';
import { CaptionsOverlay } from './CaptionsOverlay';
import { ScrubberBar } from './ScrubberBar';
import { DebugHud } from './DebugHud';
import { SyntheticCanvasPlayer } from './SyntheticCanvasPlayer';
import { Loader2, AlertTriangle, Layers, ChevronDown, CheckCircle2, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';

interface ShowcaseViewProps {
  settings: SyncSettings;
  updateSettings: (newSettings: Partial<SyncSettings>) => void;
  onEventLog: (log: Omit<EventLogEntry, 'id' | 'timestamp'>) => void;
}

export const ShowcaseView: React.FC<ShowcaseViewProps> = ({ settings, updateSettings, onEventLog }) => {
  const [selectedSampleIndex, setSelectedSampleIndex] = useState(0);
  const [useSynthetic, setUseSynthetic] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const sample = PRESET_VIDEO_SAMPLES[selectedSampleIndex];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const { stats, isLoading, hasError, errorMessage, seekToPercent } = useScrollVideoSync({
    containerRef,
    videoRef,
    settings,
    onEventLog,
  });

  // Calculate current active chapter
  const currentChapter = sample.chapters.find(
    (ch) => stats.actualTime >= ch.startTime && stats.actualTime <= ch.endTime
  ) || sample.chapters[0];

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
    <div className="relative min-h-screen bg-[#0A0A0A] text-white font-sans">
      
      {/* Sample Video Preset Selector Bar */}
      <div className="sticky top-20 z-40 bg-[#0F0F0F] border-b border-white/10 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-[#4A90E2]" />
            <span className="font-bold text-white/50 uppercase tracking-widest text-[10px]">PRESET STORY /</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PRESET_VIDEO_SAMPLES.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedSampleIndex(idx);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] transition-all flex items-center space-x-2 border ${
                  selectedSampleIndex === idx
                    ? 'bg-white text-black border-white'
                    : 'bg-[#121212] text-white/60 hover:text-white border-white/10 hover:border-white/30'
                }`}
              >
                <span>{item.title}</span>
                <span className={`px-1 py-0.2 text-[9px] font-mono ${selectedSampleIndex === idx ? 'bg-black text-white' : 'bg-white/10 text-white/50'}`}>
                  {item.chapters.length} CH
                </span>
              </button>
            ))}
          </div>

          {/* Audio Mute toggle */}
          <button
            onClick={() => {
              if (videoRef.current) {
                videoRef.current.muted = !isMuted;
                setIsMuted(!isMuted);
              }
            }}
            className="p-1.5 bg-[#121212] border border-white/10 text-white/60 hover:text-white transition"
            title={isMuted ? 'Unmute Video' : 'Mute Video'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-white/40" /> : <Volume2 className="w-4 h-4 text-[#4A90E2]" />}
          </button>
        </div>
      </div>

      {/* Main Scroll Container */}
      <div
        ref={containerRef}
        style={{ height: `${settings.containerHeightVh}vh` }}
        className="relative w-full"
      >
        {/* Sticky Video Viewport Container */}
        <div className="sticky top-32 h-[72vh] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          
          <div className="relative w-full h-full bg-[#050505] border-2 border-white/10 shadow-2xl flex items-center justify-center">
            
            {/* Native HTML5 Video Element */}
            {!useSynthetic && (
              <video
                ref={videoRef}
                src={sample.url}
                playsInline
                muted={isMuted}
                preload="auto"
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  isLoading || hasError ? 'opacity-30' : 'opacity-100'
                }`}
              />
            )}

            {/* Synthetic Canvas Video Fallback */}
            {useSynthetic && (
              <SyntheticCanvasPlayer
                currentTime={stats.actualTime}
                duration={sample.duration}
                title={currentChapter.title}
                badgeText={currentChapter.badgeText}
              />
            )}

            {/* Scroll-synced Captions Overlay */}
            {settings.showCaptions && (
              <CaptionsOverlay
                captions={currentChapter.captions}
                currentTime={stats.actualTime}
              />
            )}

            {/* Buffering Loader Spinner */}
            {isLoading && !useSynthetic && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-30 space-y-3 font-mono">
                <Loader2 className="w-8 h-8 text-[#4A90E2] animate-spin" />
                <p className="text-xs font-bold uppercase tracking-widest text-white">BUFFERING VIDEO FRAMES...</p>
                <p className="text-[10px] text-white/40">Synchronizing currentTime position</p>
              </div>
            )}

            {/* Error Message Fallback UI */}
            {hasError && !useSynthetic && (
              <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-30 p-6 text-center space-y-4 font-mono">
                <div className="w-12 h-12 bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold uppercase tracking-wider text-white">MEDIA ERROR DETECTED</h3>
                  <p className="text-xs text-rose-300 max-w-md mt-1">{errorMessage}</p>
                </div>
                <div className="flex items-center space-x-3 text-xs">
                  <button
                    onClick={() => {
                      if (videoRef.current) videoRef.current.load();
                    }}
                    className="px-4 py-2 bg-[#121212] hover:bg-white/10 text-white font-bold uppercase border border-white/20 transition flex items-center space-x-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>RETRY SOURCE</span>
                  </button>
                  <button
                    onClick={() => setUseSynthetic(true)}
                    className="px-4 py-2 bg-white text-black font-bold uppercase tracking-wider transition hover:bg-white/90"
                  >
                    CANVAS FALLBACK
                  </button>
                </div>
              </div>
            )}

            {/* Chapter Header Badge Overlay (Top Left) */}
            <div className="absolute top-4 left-4 z-20 pointer-events-none">
              <div className="bg-black/90 border border-white/20 px-4 py-2 flex items-center space-x-3 font-mono text-xs">
                <span className="w-2 h-2 bg-[#4A90E2]" />
                <span className="font-bold text-white uppercase tracking-widest">
                  {currentChapter.badgeText}
                </span>
                <span className="text-white/20">/</span>
                <span className="text-white/70">{currentChapter.title}</span>
              </div>
            </div>

            {/* Scroll Indicator Prompt */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
              <div className="bg-black/90 px-4 py-1.5 border border-white/20 text-[10px] font-mono font-bold uppercase tracking-widest text-white/80 flex items-center space-x-2 animate-pulse">
                <span>SCROLL DOWN TO ADVANCE TIMELINE</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#4A90E2]" />
              </div>
            </div>

          </div>

          {/* Floating Scrub Control Bar */}
          <div className="mt-3">
            <ScrubberBar
              stats={stats}
              duration={sample.duration}
              onSeekPercent={seekToPercent}
              onStepFrame={handleStepFrame}
              onResetToStart={handleResetToStart}
              useSynthetic={useSynthetic}
              setUseSynthetic={setUseSynthetic}
            />
          </div>

        </div>

        {/* Parallax Floating Cards along the scroll path */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[80vh] pb-32 space-y-96 pointer-events-none">
          {sample.chapters.map((ch, index) => (
            <motion.div
              key={ch.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ margin: '-100px' }}
              transition={{ duration: 0.5 }}
              className={`max-w-lg pointer-events-auto ${index % 2 === 0 ? 'ml-auto' : 'mr-auto'}`}
            >
              <div className="bg-[#0A0A0A] border-2 border-white/20 p-8 space-y-4 shadow-2xl relative">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest bg-white text-black">
                    {ch.badgeText}
                  </span>
                  <span className="text-white/40">
                    [{ch.startTime}s - {ch.endTime}s]
                  </span>
                </div>

                <h3 className="text-2xl font-black uppercase tracking-tight text-white">{ch.title}</h3>
                <p className="text-xs text-[#4A90E2] font-mono uppercase tracking-wider">{ch.subtitle}</p>
                <p className="text-xs text-white/70 leading-relaxed font-sans">{ch.description}</p>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                  <span className="flex items-center space-x-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span className="uppercase text-[10px] tracking-wider">LOCKED TO SCROLL</span>
                  </span>
                  <button
                    onClick={() => {
                      const pct = ch.startTime / sample.duration;
                      seekToPercent(pct);
                    }}
                    className="text-[#4A90E2] font-bold uppercase hover:underline"
                  >
                    JUMP TO CHAPTER →
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>

      {/* Persistent Inspector Drawer */}
      <div className="fixed bottom-4 right-4 z-40 max-w-sm w-full hidden md:block">
        <DebugHud
          stats={stats}
          settings={settings}
          updateSettings={updateSettings}
        />
      </div>

    </div>
  );
};

