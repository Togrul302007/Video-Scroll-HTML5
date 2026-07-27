import React from 'react';
import { SyncStats, SyncSettings } from '../types';
import { Activity, Clock, Zap, ChevronDown, ChevronUp } from 'lucide-react';

interface DebugHudProps {
  stats: SyncStats;
  settings: SyncSettings;
  updateSettings: (newSettings: Partial<SyncSettings>) => void;
}

export const DebugHud: React.FC<DebugHudProps> = ({ stats, settings, updateSettings }) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  return (
    <div className="bg-[#0F0F0F] border-2 border-white/20 p-4 text-white shadow-2xl text-xs space-y-3 font-mono">
      {/* Header */}
      <div
        className="flex items-center justify-between cursor-pointer border-b border-white/10 pb-2"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-[#4A90E2]" />
          <span className="font-bold tracking-wider uppercase text-white text-[11px]">PERFORMANCE INSPECTOR</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 text-[10px] font-bold bg-white text-black uppercase">
            {stats.fps} FPS
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4 text-white/50" /> : <ChevronDown className="w-4 h-4 text-white/50" />}
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-4 pt-1">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
            <div className="bg-black p-2 border border-white/10">
              <span className="text-white/40 text-[9px] block uppercase">TARGET TIME</span>
              <span className="text-xs font-bold text-[#4A90E2]">{stats.targetTime.toFixed(2)}s</span>
            </div>

            <div className="bg-black p-2 border border-white/10">
              <span className="text-white/40 text-[9px] block uppercase">ACTUAL TIME</span>
              <span className="text-xs font-bold text-white">{stats.actualTime.toFixed(2)}s</span>
            </div>

            <div className="bg-black p-2 border border-white/10">
              <span className="text-white/40 text-[9px] block uppercase">SCROLL DEPTH</span>
              <span className="text-xs font-bold text-white/80">{stats.currentScrollPercent}%</span>
            </div>

            <div className="bg-black p-2 border border-white/10">
              <span className="text-white/40 text-[9px] block uppercase">DELTA MS</span>
              <span className="text-xs font-bold text-emerald-400">{stats.deltaMs}ms</span>
            </div>
          </div>

          {/* Status Badges */}
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase">
            <span
              className={`px-2 py-1 border flex items-center space-x-1 ${
                stats.isSeeking
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-black text-white/60 border-white/10'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>{stats.isSeeking ? 'DOM Seeking' : 'Frame Ready'}</span>
            </span>

            <span
              className={`px-2 py-1 border flex items-center space-x-1 ${
                stats.isIdle
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                  : 'bg-[#4A90E2]/20 text-[#4A90E2] border-[#4A90E2]/50'
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>{stats.isIdle ? 'IDLE (PAUSED)' : 'ACTIVE SCROLL'}</span>
            </span>

            <span className="px-2 py-1 bg-black text-white/60 border border-white/10">
              SEEKS: {stats.totalSeekCount}
            </span>

            <span className="px-2 py-1 bg-black text-white/60 border border-white/10">
              THROTTLED: {stats.throttledEventCount}
            </span>
          </div>

          {/* Real-time Settings Adjusters */}
          <div className="space-y-3 pt-2 border-t border-white/10">
            {/* LERP Easing Factor */}
            <div>
              <div className="flex justify-between items-center text-[10px] mb-1 font-bold">
                <span className="text-white/80 uppercase">LERP Easing Speed ({settings.easingFactor})</span>
                <span className="text-white/40 text-[9px]">0.02 → 0.5</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.5"
                step="0.01"
                value={settings.easingFactor}
                onChange={(e) => updateSettings({ easingFactor: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-[#1A1A1A] appearance-none cursor-pointer accent-[#4A90E2]"
              />
            </div>

            {/* Scroll Space Height */}
            <div>
              <div className="flex justify-between items-center text-[10px] mb-1 font-bold">
                <span className="text-white/80 uppercase">Scroll Container Height ({settings.containerHeightVh}vh)</span>
                <span className="text-white/40 text-[9px]">150vh → 600vh</span>
              </div>
              <input
                type="range"
                min="150"
                max="600"
                step="25"
                value={settings.containerHeightVh}
                onChange={(e) => updateSettings({ containerHeightVh: parseInt(e.target.value, 10) })}
                className="w-full h-1.5 bg-[#1A1A1A] appearance-none cursor-pointer accent-[#4A90E2]"
              />
            </div>

            {/* Checkbox Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[10px] uppercase font-bold">
              <label className="flex items-center space-x-2 text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.pauseOnIdle}
                  onChange={(e) => updateSettings({ pauseOnIdle: e.target.checked })}
                  className="rounded-none bg-black border-white/30 text-[#4A90E2] focus:ring-0"
                />
                <span>Pause When Idle</span>
              </label>

              <label className="flex items-center space-x-2 text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enableLerp}
                  onChange={(e) => updateSettings({ enableLerp: e.target.checked })}
                  className="rounded-none bg-black border-white/30 text-[#4A90E2] focus:ring-0"
                />
                <span>Enable Lerp</span>
              </label>

              <label className="flex items-center space-x-2 text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.showCaptions}
                  onChange={(e) => updateSettings({ showCaptions: e.target.checked })}
                  className="rounded-none bg-black border-white/30 text-[#4A90E2] focus:ring-0"
                />
                <span>Scroll Captions</span>
              </label>

              <label className="flex items-center space-x-2 text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.useIntersectionObserver}
                  onChange={(e) => updateSettings({ useIntersectionObserver: e.target.checked })}
                  className="rounded-none bg-black border-white/30 text-[#4A90E2] focus:ring-0"
                />
                <span>Intersection Obs.</span>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
