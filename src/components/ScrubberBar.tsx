import React from 'react';
import { RotateCcw, ChevronLeft, ChevronRight, Gauge } from 'lucide-react';
import { SyncStats } from '../types';

interface ScrubberBarProps {
  stats: SyncStats;
  duration: number;
  onSeekPercent: (percent: number) => void;
  onStepFrame: (seconds: number) => void;
  onResetToStart: () => void;
  useSynthetic: boolean;
  setUseSynthetic: (val: boolean) => void;
}

export const ScrubberBar: React.FC<ScrubberBarProps> = ({
  stats,
  duration,
  onSeekPercent,
  onStepFrame,
  onResetToStart,
  useSynthetic,
  setUseSynthetic,
}) => {
  const formatTime = (s: number) => {
    if (isNaN(s)) return '00:00';
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const currentPercent = stats.currentScrollPercent;

  return (
    <div className="bg-[#0F0F0F] border-2 border-white/10 p-4 text-white shadow-2xl space-y-3 font-mono">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Playback Step buttons */}
        <div className="flex items-center space-x-1">
          <button
            onClick={onResetToStart}
            className="p-2 bg-[#121212] hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition"
            title="Reset to 0s"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onStepFrame(-0.1)}
            className="p-2 bg-[#121212] hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition flex items-center space-x-1"
            title="Back 1 Frame (-0.1s)"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[10px] font-bold">-0.1S</span>
          </button>

          <button
            onClick={() => onStepFrame(0.1)}
            className="p-2 bg-[#121212] hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition flex items-center space-x-1"
            title="Forward 1 Frame (+0.1s)"
          >
            <span className="hidden sm:inline text-[10px] font-bold">+0.1S</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Timecode Badge */}
        <div className="flex items-center space-x-2 bg-black px-3 py-1.5 border border-white/20 text-xs font-bold">
          <span className="text-[#4A90E2]">{formatTime(stats.actualTime)}</span>
          <span className="text-white/30">/</span>
          <span className="text-white/60">{formatTime(duration)}</span>
          <span className="text-white/40 text-[10px] font-normal ml-2">[{currentPercent}%]</span>
        </div>

        {/* Renderer Toggle */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setUseSynthetic(!useSynthetic)}
            className={`px-3 py-1.5 font-bold uppercase text-[10px] tracking-wider transition border flex items-center space-x-1.5 ${
              useSynthetic
                ? 'bg-purple-600/30 text-purple-200 border-purple-500/50'
                : 'bg-[#121212] text-white/70 border-white/10 hover:border-white/30'
            }`}
          >
            <Gauge className="w-3.5 h-3.5 text-[#4A90E2]" />
            <span>{useSynthetic ? 'CANVAS MODE' : 'HTML5 VIDEO MODE'}</span>
          </button>
        </div>
      </div>

      {/* Manual Timeline Slider */}
      <div className="relative group flex items-center h-4">
        <input
          type="range"
          min="0"
          max="100"
          step="0.1"
          value={currentPercent}
          onChange={(e) => onSeekPercent(parseFloat(e.target.value) / 100)}
          className="w-full h-2 bg-[#1A1A1A] appearance-none cursor-pointer accent-[#4A90E2] focus:outline-none"
        />
        
        {/* Progress Track */}
        <div
          className="absolute left-0 top-1 bottom-1 bg-[#4A90E2] pointer-events-none h-2"
          style={{ width: `${currentPercent}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[10px] text-white/40 uppercase tracking-wider">
        <span>SCROLL OR SCRUB TIMELINE</span>
        <span className="hidden sm:inline">TARGET: {stats.targetTime.toFixed(2)}S • ACTUAL: {stats.actualTime.toFixed(2)}S</span>
      </div>
    </div>
  );
};

