export interface CaptionMarker {
  id: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  title: string;
  text: string;
  category?: string;
  position?: 'bottom' | 'top' | 'middle' | 'side-left' | 'side-right';
}

export interface VideoChapter {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  videoUrl: string;
  fallbackPoster?: string;
  startTime: number; // in seconds inside video
  endTime: number;
  captions: CaptionMarker[];
  badgeText?: string;
}

export interface VideoSample {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  duration: number; // estimated duration in seconds
  thumbnail: string;
  tags: string[];
  chapters: VideoChapter[];
}

export interface SyncStats {
  fps: number;
  currentScrollPercent: number; // 0 - 100
  targetTime: number; // in seconds
  actualTime: number; // in seconds
  deltaMs: number;
  isSeeking: boolean;
  isIdle: boolean;
  isBuffered: boolean;
  isIntersecting: boolean;
  throttledEventCount: number;
  totalSeekCount: number;
}

export interface SyncSettings {
  easingFactor: number; // 0.01 (buttery smooth) to 0.5 (snappy)
  pauseOnIdle: boolean;
  idleDelayMs: number;
  throttleMs: number;
  enableLerp: boolean;
  showDebugHud: boolean;
  showCaptions: boolean;
  containerHeightVh: number; // e.g. 300 for 300vh scroll space
  useIntersectionObserver: boolean;
}

export interface EventLogEntry {
  id: string;
  timestamp: string;
  type: 'scroll' | 'seek' | 'idle' | 'buffer' | 'error' | 'intersect' | 'config';
  message: string;
  detail?: string;
}
