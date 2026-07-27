import React from 'react';
import { BookOpen, Cpu, ShieldCheck, Zap, Activity, Terminal } from 'lucide-react';

export const DocsView: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 text-white font-sans">
      
      {/* Hero Banner */}
      <div className="bg-[#0F0F0F] border-2 border-white/20 p-8 shadow-2xl relative overflow-hidden font-mono">
        <div className="space-y-4 relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white text-black text-[10px] font-bold uppercase tracking-widest">
            <BookOpen className="w-3.5 h-3.5" />
            <span>03 / TECHNICAL SPECIFICATION</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white font-sans">
            SCROLL-DRIVEN HTML5 VIDEO SEEKING
          </h1>

          <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-sans">
            A comprehensive guide to mapping browser scroll offsets to HTML5 <code className="text-[#4A90E2] bg-black px-1.5 py-0.5 border border-white/20 font-mono">currentTime</code>, preventing DOM seek bottlenecks, applying LERP easing, and optimizing battery/GPU usage with idle pauses.
          </p>
        </div>
      </div>

      {/* Core Objectives Check Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
        <div className="bg-[#0F0F0F] border-2 border-white/10 p-6 space-y-3">
          <div className="w-10 h-10 bg-white text-black font-black flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-black uppercase text-white font-sans">1. SCROLL OFFSET CALCULATION</h3>
          <p className="text-xs text-white/60 leading-relaxed font-sans">
            The scroll progress <code className="text-[#4A90E2] font-mono">P ∈ [0, 1]</code> is computed by observing the container’s <code className="text-[#4A90E2] font-mono">getBoundingClientRect().top</code> relative to viewport height.
          </p>
          <div className="p-3 bg-black border border-white/20 text-[10px] text-[#4A90E2]">
            PROGRESS = (-RECT.TOP) / (RECT.HEIGHT - WINDOW.INNERHEIGHT);
          </div>
        </div>

        <div className="bg-[#0F0F0F] border-2 border-white/10 p-6 space-y-3">
          <div className="w-10 h-10 bg-white text-black font-black flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-black uppercase text-white font-sans">2. LERP FRAME INTERPOLATION</h3>
          <p className="text-xs text-white/60 leading-relaxed font-sans">
            To eliminate harsh jumps, linear interpolation smooths frame transitions smoothly inside a <code className="text-[#4A90E2] font-mono">requestAnimationFrame</code> render loop.
          </p>
          <div className="p-3 bg-black border border-white/20 text-[10px] text-[#4A90E2]">
            CURRENT = CURRENT + (TARGET - CURRENT) * EASINGFACTOR;
          </div>
        </div>

        <div className="bg-[#0F0F0F] border-2 border-white/10 p-6 space-y-3">
          <div className="w-10 h-10 bg-white text-black font-black flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-black uppercase text-white font-sans">3. IDLE PAUSE GUARD</h3>
          <p className="text-xs text-white/60 leading-relaxed font-sans">
            When scrolling ceases for <code className="text-emerald-400 font-mono">&gt;150ms</code>, the video element is explicitly paused. This prevents the browser from running background hardware decoders unnecessarily.
          </p>
          <div className="p-3 bg-black border border-white/20 text-[10px] text-emerald-400">
            IF (ISIDLE &amp;&amp; !VIDEO.PAUSED) VIDEO.PAUSE();
          </div>
        </div>

        <div className="bg-[#0F0F0F] border-2 border-white/10 p-6 space-y-3">
          <div className="w-10 h-10 bg-white text-black font-black flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-black uppercase text-white font-sans">4. FAST SEEKING GUARD</h3>
          <p className="text-xs text-white/60 leading-relaxed font-sans">
            If <code className="text-purple-300 font-mono">video.seeking</code> is true, subsequent DOM time assignments are safely queued to prevent thread lockups or frame skipping.
          </p>
          <div className="p-3 bg-black border border-white/20 text-[10px] text-purple-300">
            IF (!VIDEO.SEEKING) VIDEO.CURRENTTIME = CURRENT;
          </div>
        </div>
      </div>

      {/* Full Code Snippet Section */}
      <div className="bg-black border-2 border-white/20 p-6 space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-[#4A90E2]" />
            <span className="font-bold text-white uppercase text-xs">useScrollVideoSync.ts Snippet</span>
          </div>
          <span className="text-[10px] bg-white text-black font-bold uppercase px-2 py-0.5">
            HOOK ARCHITECTURE
          </span>
        </div>

        <pre className="bg-[#0A0A0A] p-4 text-[11px] font-mono text-white/80 overflow-x-auto leading-relaxed border border-white/10">
{`import { useEffect, useRef } from 'react';

export function useScrollVideoSync(containerRef, videoRef, easing = 0.1) {
  const targetTimeRef = useRef(0);
  const currentTimeRef = useRef(0);

  useEffect(() => {
    let rafId;

    const onScroll = () => {
      const container = containerRef.current;
      const video = videoRef.current;
      if (!container || !video || isNaN(video.duration)) return;

      const rect = container.getBoundingClientRect();
      const scrollableHeight = rect.height - window.innerHeight;
      const progress = Math.max(0, Math.min(1, -rect.top / scrollableHeight));

      targetTimeRef.current = progress * video.duration;
    };

    const renderLoop = () => {
      const video = videoRef.current;
      if (video && !isNaN(video.duration)) {
        // Linear Interpolation (LERP)
        const diff = targetTimeRef.current - currentTimeRef.current;
        currentTimeRef.current += diff * easing;

        // Apply currentTime if difference is noticeable and not already seeking
        if (Math.abs(video.currentTime - currentTimeRef.current) > 0.01 && !video.seeking) {
          video.currentTime = currentTimeRef.current;
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [containerRef, videoRef, easing]);
}`}
        </pre>
      </div>

    </div>
  );
};

