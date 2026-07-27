import { useState, useEffect, useRef, useCallback, RefObject } from 'react';
import { SyncSettings, SyncStats, EventLogEntry } from '../types';

interface UseScrollVideoSyncProps {
  containerRef: RefObject<HTMLDivElement | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  videoStartTime?: number;
  videoEndTime?: number;
  settings: SyncSettings;
  onEventLog?: (log: Omit<EventLogEntry, 'id' | 'timestamp'>) => void;
}

export function useScrollVideoSync({
  containerRef,
  videoRef,
  videoStartTime = 0,
  videoEndTime,
  settings,
  onEventLog,
}: UseScrollVideoSyncProps) {
  const [stats, setStats] = useState<SyncStats>({
    fps: 60,
    currentScrollPercent: 0,
    targetTime: 0,
    actualTime: 0,
    deltaMs: 0,
    isSeeking: false,
    isIdle: true,
    isBuffered: false,
    isIntersecting: true,
    throttledEventCount: 0,
    totalSeekCount: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mutable refs for high-frequency rAF animation state
  const targetTimeRef = useRef<number>(0);
  const interpolatedTimeRef = useRef<number>(0);
  const lastScrollTimeRef = useRef<number>(Date.now());
  const rafIdRef = useRef<number | null>(null);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const throttleTimerRef = useRef<number | null>(null);
  const isIntersectingRef = useRef<boolean>(true);
  const frameCountRef = useRef<number>(0);
  const lastFpsCheckRef = useRef<number>(performance.now());
  const throttledCountRef = useRef<number>(0);
  const seekCountRef = useRef<number>(0);

  // Safe duration range
  const getEffectiveEndTime = useCallback(() => {
    const video = videoRef.current;
    if (videoEndTime && videoEndTime > videoStartTime) {
      return videoEndTime;
    }
    if (video && !isNaN(video.duration) && video.duration > 0) {
      return video.duration;
    }
    return 10; // default fallback seconds
  }, [videoEndTime, videoStartTime, videoRef]);

  // Log helper
  const addLog = useCallback(
    (type: EventLogEntry['type'], message: string, detail?: string) => {
      if (onEventLog) {
        onEventLog({ type, message, detail });
      }
    },
    [onEventLog]
  );

  // Calculate scroll progress (0.0 to 1.0)
  const calculateScrollProgress = useCallback(() => {
    const container = containerRef.current;
    if (!container) return 0;

    const rect = container.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const totalScrollableHeight = rect.height - windowHeight;

    if (totalScrollableHeight <= 0) return 0;

    // How far the top of the container has scrolled above the viewport top
    const scrolledPx = -rect.top;
    const rawProgress = scrolledPx / totalScrollableHeight;

    return Math.max(0, Math.min(1, rawProgress));
  }, [containerRef]);

  // Handle scroll calculation
  const handleScroll = useCallback(() => {
    lastScrollTimeRef.current = Date.now();

    const progress = calculateScrollProgress();
    const startTime = videoStartTime;
    const endTime = getEffectiveEndTime();
    const durationRange = Math.max(0.1, endTime - startTime);
    const newTargetTime = startTime + progress * durationRange;

    targetTimeRef.current = newTargetTime;

    // Throttle tracking statistics
    throttledCountRef.current += 1;

    // Clear previous idle timer
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }

    setStats((prev) => ({
      ...prev,
      isIdle: false,
      currentScrollPercent: Math.round(progress * 100),
      targetTime: Number(newTargetTime.toFixed(2)),
      throttledEventCount: throttledCountRef.current,
    }));

    // Set idle timeout
    if (settings.pauseOnIdle) {
      idleTimerRef.current = setTimeout(() => {
        setStats((prev) => ({ ...prev, isIdle: true }));
        addLog('idle', 'User idle detected - video decoding paused', `Target: ${newTargetTime.toFixed(2)}s`);
        // Ensure video is paused
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      }, settings.idleDelayMs);
    }
  }, [calculateScrollProgress, videoStartTime, getEffectiveEndTime, settings.pauseOnIdle, settings.idleDelayMs, addLog, videoRef]);

  // Main animation frame loop
  useEffect(() => {
    let lastTime = performance.now();

    const renderLoop = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;

      // Calculate FPS
      frameCountRef.current++;
      if (time - lastFpsCheckRef.current >= 1000) {
        const currentFps = Math.round((frameCountRef.current * 1000) / (time - lastFpsCheckRef.current));
        frameCountRef.current = 0;
        lastFpsCheckRef.current = time;
        setStats((prev) => ({ ...prev, fps: currentFps }));
      }

      const video = videoRef.current;
      if (video && isIntersectingRef.current && !isNaN(video.duration)) {
        const target = targetTimeRef.current;
        let current = interpolatedTimeRef.current;

        if (settings.enableLerp) {
          // Linear interpolation: current + (target - current) * lerpFactor
          const diff = target - current;
          current += diff * settings.easingFactor;

          // Snap if very close
          if (Math.abs(diff) < 0.002) {
            current = target;
          }
        } else {
          current = target;
        }

        interpolatedTimeRef.current = current;

        // Apply time to video element if difference is meaningful and video is ready
        if (Math.abs(video.currentTime - current) > 0.01) {
          // Ensure video is kept paused during scroll scrubbing to prevent audio/play conflict
          if (!video.paused) {
            video.pause();
          }

          // Guard seeking state for ultra-fast scrubbing stability
          if (!video.seeking) {
            try {
              // Fast seek option if available, otherwise currentTime
              if ('fastSeek' in video && typeof (video as any).fastSeek === 'function') {
                (video as any).fastSeek(current);
              } else {
                video.currentTime = current;
              }
              seekCountRef.current++;
            } catch (err) {
              // Safari / Mobile bounds check edge cases
            }
          }
        }

        setStats((prev) => ({
          ...prev,
          actualTime: Number(video.currentTime.toFixed(2)),
          deltaMs: Number(delta.toFixed(1)),
          isSeeking: video.seeking,
          totalSeekCount: seekCountRef.current,
        }));
      }

      rafIdRef.current = requestAnimationFrame(renderLoop);
    };

    rafIdRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [videoRef, settings.enableLerp, settings.easingFactor]);

  // Scroll Event Listener
  useEffect(() => {
    let lastEventTime = 0;

    const onScrollOrWheel = () => {
      const now = performance.now();
      if (settings.throttleMs > 0) {
        if (now - lastEventTime >= settings.throttleMs) {
          lastEventTime = now;
          handleScroll();
        }
      } else {
        handleScroll();
      }
    };

    window.addEventListener('scroll', onScrollOrWheel, { passive: true });
    window.addEventListener('resize', onScrollOrWheel, { passive: true });

    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener('scroll', onScrollOrWheel);
      window.removeEventListener('resize', onScrollOrWheel);
    };
  }, [handleScroll, settings.throttleMs]);

  // Intersection Observer setup
  useEffect(() => {
    if (!settings.useIntersectionObserver || !containerRef.current) {
      isIntersectingRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        isIntersectingRef.current = entry.isIntersecting;
        setStats((prev) => ({ ...prev, isIntersecting: entry.isIntersecting }));
        addLog(
          'intersect',
          entry.isIntersecting ? 'Video element entered viewport' : 'Video element left viewport - frame updates suspended',
          `Ratio: ${(entry.intersectionRatio * 100).toFixed(0)}%`
        );
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1.0] }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [containerRef, settings.useIntersectionObserver, addLog]);

  // Video Element Event Handlers for Loading / Errors
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);
    setHasError(false);
    setErrorMessage(null);

    const handleLoadedMetadata = () => {
      setIsLoading(false);
      setStats((prev) => ({ ...prev, isBuffered: true }));
      addLog('buffer', 'Video metadata loaded successfully', `Duration: ${video.duration.toFixed(2)}s`);
      // Initial trigger to sync
      handleScroll();
    };

    const handleWaiting = () => {
      setIsLoading(true);
      addLog('buffer', 'Video buffering / waiting for frame data');
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    const handleError = () => {
      setIsLoading(false);
      setHasError(true);
      const err = video.error;
      const msg = err ? `Error Code ${err.code}: ${err.message || 'Media source error'}` : 'Failed to load video file.';
      setErrorMessage(msg);
      addLog('error', 'Video loading failed', msg);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);

    // If metadata already loaded
    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, [videoRef, addLog, handleScroll]);

  // Manual Seek helper function
  const seekToPercent = useCallback(
    (percent: number) => {
      const startTime = videoStartTime;
      const endTime = getEffectiveEndTime();
      const clamped = Math.max(0, Math.min(1, percent));
      const targetSec = startTime + clamped * (endTime - startTime);

      targetTimeRef.current = targetSec;
      interpolatedTimeRef.current = targetSec;

      if (videoRef.current) {
        videoRef.current.currentTime = targetSec;
      }

      setStats((prev) => ({
        ...prev,
        currentScrollPercent: Math.round(clamped * 100),
        targetTime: Number(targetSec.toFixed(2)),
        actualTime: Number(targetSec.toFixed(2)),
      }));

      addLog('seek', `Manual timeline scrub to ${(clamped * 100).toFixed(0)}%`, `${targetSec.toFixed(2)}s`);
    },
    [videoStartTime, getEffectiveEndTime, videoRef, addLog]
  );

  return {
    stats,
    isLoading,
    hasError,
    errorMessage,
    seekToPercent,
  };
}
