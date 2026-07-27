import React from 'react';
import { CaptionMarker } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Compass } from 'lucide-react';

interface CaptionsOverlayProps {
  captions: CaptionMarker[];
  currentTime: number;
}

export const CaptionsOverlay: React.FC<CaptionsOverlayProps> = ({ captions, currentTime }) => {
  // Find caption active at current time
  const activeCaption = captions.find(
    (c) => currentTime >= c.startTime && currentTime <= c.endTime
  );

  if (!activeCaption) return null;

  const positionClasses = {
    bottom: 'bottom-8 left-1/2 -translate-x-1/2 max-w-xl text-center',
    top: 'top-8 left-1/2 -translate-x-1/2 max-w-xl text-center',
    middle: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-xl text-center',
    'side-left': 'top-1/2 left-8 -translate-y-1/2 max-w-md text-left',
    'side-right': 'top-1/2 right-8 -translate-y-1/2 max-w-md text-right',
  }[activeCaption.position || 'bottom'];

  return (
    <div className="absolute inset-0 pointer-events-none z-20 p-6 overflow-hidden font-mono">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCaption.id}
          initial={{ opacity: 0, y: 15, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -15, scale: 0.96 }}
          transition={{ duration: 0.25 }}
          className={`absolute ${positionClasses}`}
        >
          <div className="bg-black/95 border-2 border-white/30 p-5 shadow-2xl text-white relative">
            <div className="flex items-center space-x-2 text-[#4A90E2] text-xs font-bold uppercase tracking-widest mb-1">
              <span className="w-2 h-2 bg-[#4A90E2]" />
              <span>{activeCaption.title}</span>
            </div>

            <p className="text-sm sm:text-base font-bold text-white leading-snug uppercase tracking-tight font-sans">
              {activeCaption.text}
            </p>

            <div className="mt-3 text-[10px] text-white/40 uppercase tracking-widest flex items-center justify-between border-t border-white/10 pt-2 font-mono">
              <span className="flex items-center space-x-1 text-white/60">
                <Compass className="w-3 h-3 text-[#4A90E2]" />
                <span>SCROLL SYNC OVERLAY</span>
              </span>
              <span>
                [{activeCaption.startTime.toFixed(1)}S - {activeCaption.endTime.toFixed(1)}S]
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

