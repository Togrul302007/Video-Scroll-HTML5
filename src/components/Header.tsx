import React from 'react';
import { Film, Sliders, BookOpen, Activity, Play, Zap, RefreshCw } from 'lucide-react';
import { SyncStats, SyncSettings } from '../types';

interface HeaderProps {
  activeTab: 'showcase' | 'lab' | 'docs';
  setActiveTab: (tab: 'showcase' | 'lab' | 'docs') => void;
  stats: SyncStats;
  settings: SyncSettings;
  updateSettings: (newSettings: Partial<SyncSettings>) => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  stats,
  settings,
  updateSettings,
  onReset,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-white/10 text-white transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setActiveTab('showcase')}>
          <div className="w-10 h-10 border border-white/20 bg-white/5 flex items-center justify-center text-[#4A90E2] font-black group-hover:border-[#4A90E2] transition">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-xl tracking-tighter uppercase leading-none">
                VIDEO<span className="text-[#4A90E2]">SCROLL</span>
              </span>
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold tracking-widest uppercase bg-white/10 text-white border border-white/20">
                HTML5
              </span>
            </div>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1 hidden sm:block">
              Precise Scroll-Position Engine
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex items-center bg-[#121212] p-1 border border-white/10">
          <button
            onClick={() => setActiveTab('showcase')}
            className={`flex items-center space-x-2 px-3.5 py-2 text-[11px] font-mono uppercase tracking-wider transition-all ${
              activeTab === 'showcase'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span className="hidden md:inline">01 / SHOWCASE</span>
            <span className="md:hidden">SHOWCASE</span>
          </button>

          <button
            onClick={() => setActiveTab('lab')}
            className={`flex items-center space-x-2 px-3.5 py-2 text-[11px] font-mono uppercase tracking-wider transition-all ${
              activeTab === 'lab'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden md:inline">02 / LAB</span>
            <span className="md:hidden">LAB</span>
          </button>

          <button
            onClick={() => setActiveTab('docs')}
            className={`flex items-center space-x-2 px-3.5 py-2 text-[11px] font-mono uppercase tracking-wider transition-all ${
              activeTab === 'docs'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden md:inline">03 / SPECS</span>
            <span className="md:hidden">SPECS</span>
          </button>
        </nav>

        {/* Live Status Badges & Quick Controls */}
        <div className="hidden lg:flex items-center space-x-3 text-xs font-mono">
          {/* FPS Badge */}
          <div className="flex items-center space-x-2 bg-[#121212] px-3 py-1.5 border border-white/10">
            <Zap className={`w-3.5 h-3.5 ${stats.fps > 45 ? 'text-[#4A90E2]' : 'text-amber-400'}`} />
            <span className="text-white/40 uppercase text-[10px]">FPS:</span>
            <span className="font-bold text-white">{stats.fps}</span>
          </div>

          {/* Idle Badge */}
          <div
            onClick={() => updateSettings({ pauseOnIdle: !settings.pauseOnIdle })}
            className={`flex items-center space-x-2 px-3 py-1.5 border cursor-pointer transition-all ${
              stats.isIdle
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                : 'bg-[#4A90E2]/10 text-[#4A90E2] border-[#4A90E2]/30'
            }`}
            title="Click to toggle Pause on Idle"
          >
            <Activity className="w-3.5 h-3.5" />
            <span className="font-bold text-[10px] tracking-wider uppercase">
              {stats.isIdle ? 'IDLE (PAUSED)' : 'ACTIVE'}
            </span>
          </div>

          {/* Reset Button */}
          <button
            onClick={onReset}
            className="p-2 text-white/60 hover:text-white bg-[#121212] hover:bg-white/10 border border-white/10 transition"
            title="Reset Scroll Position & Player"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </header>
  );
};

