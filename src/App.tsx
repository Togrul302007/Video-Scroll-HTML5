import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ShowcaseView } from './components/ShowcaseView';
import { VideoLabView } from './components/VideoLabView';
import { DocsView } from './components/DocsView';
import { SyncSettings, SyncStats, EventLogEntry } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'showcase' | 'lab' | 'docs'>('showcase');

  const [settings, setSettings] = useState<SyncSettings>({
    easingFactor: 0.08,
    pauseOnIdle: true,
    idleDelayMs: 200,
    throttleMs: 0,
    enableLerp: true,
    showDebugHud: true,
    showCaptions: true,
    containerHeightVh: 300,
    useIntersectionObserver: true,
  });

  const [logs, setLogs] = useState<EventLogEntry[]>([]);

  // Telemetry logger callback
  const handleEventLog = useCallback((newLog: Omit<EventLogEntry, 'id' | 'timestamp'>) => {
    const entry: EventLogEntry = {
      ...newLog,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3 }),
    };

    setLogs((prev) => [entry, ...prev].slice(0, 50));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<SyncSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  const handleReset = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleEventLog({ type: 'config', message: 'Reset scroll position to 0' });
  }, [handleEventLog]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-[#4A90E2] selection:text-black bg-tech-grid">
      
      {/* Top Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={{
          fps: 60,
          currentScrollPercent: 0,
          targetTime: 0,
          actualTime: 0,
          deltaMs: 16.6,
          isSeeking: false,
          isIdle: true,
          isBuffered: true,
          isIntersecting: true,
          throttledEventCount: 0,
          totalSeekCount: 0,
        }}
        settings={settings}
        updateSettings={updateSettings}
        onReset={handleReset}
      />

      {/* Dynamic View Tab Switching */}
      <main className="pb-16">
        {activeTab === 'showcase' && (
          <ShowcaseView
            settings={settings}
            updateSettings={updateSettings}
            onEventLog={handleEventLog}
          />
        )}

        {activeTab === 'lab' && (
          <VideoLabView
            settings={settings}
            updateSettings={updateSettings}
            logs={logs}
            onEventLog={handleEventLog}
            onClearLogs={() => setLogs([])}
          />
        )}

        {activeTab === 'docs' && <DocsView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0A0A0A] py-8 text-center text-[10px] text-white/40 font-mono uppercase tracking-widest">
        <p>SCROLLFRAME SYNC • HTML5 VIDEO API FRAME CONTROL • BUILT WITH REACT 19 & TAILWIND CSS</p>
      </footer>

    </div>
  );
}

