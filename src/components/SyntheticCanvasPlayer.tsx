import React, { useEffect, useRef } from 'react';

interface SyntheticCanvasPlayerProps {
  currentTime: number;
  duration: number;
  title?: string;
  badgeText?: string;
  className?: string;
}

export const SyntheticCanvasPlayer: React.FC<SyntheticCanvasPlayerProps> = ({
  currentTime,
  duration,
  title = 'Procedural Kinetic Engine',
  badgeText = 'CANVAS FALLBACK',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas size
    const width = (canvas.width = 1280);
    const height = (canvas.height = 720);

    const progress = Math.max(0, Math.min(1, currentTime / (duration || 10)));
    const frameNumber = Math.floor(currentTime * 30); // 30fps equivalence

    // Background Gradient based on progress
    const hue1 = (220 + progress * 140) % 360;
    const hue2 = (280 + progress * 180) % 360;
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, `hsl(${hue1}, 70%, 10%)`);
    grad.addColorStop(1, `hsl(${hue2}, 80%, 5%)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Animated Grid System
    ctx.strokeStyle = `hsla(${hue1}, 50%, 40%, 0.25)`;
    ctx.lineWidth = 1;
    const gridSize = 40;
    const offsetY = (progress * 400) % gridSize;

    ctx.beginPath();
    for (let x = 0; x < width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = offsetY; y < height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Kinetic 3D-like Geometry Ring (Zooms and rotates with currentTime)
    const centerX = width / 2;
    const centerY = height / 2;
    const ringRadius = 140 + Math.sin(progress * Math.PI * 4) * 60;
    const rotationAngle = progress * Math.PI * 6;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotationAngle);

    // Outer Neon Ring
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = `hsl(${hue1}, 100%, 60%)`;
    ctx.lineWidth = 6;
    ctx.shadowColor = `hsl(${hue1}, 100%, 50%)`;
    ctx.shadowBlur = 25;
    ctx.stroke();

    // Geometric spokes
    const spokes = 12;
    for (let i = 0; i < spokes; i++) {
      const angle = (i * Math.PI * 2) / spokes;
      const x1 = Math.cos(angle) * (ringRadius - 30);
      const y1 = Math.sin(angle) * (ringRadius - 30);
      const x2 = Math.cos(angle) * (ringRadius + 30);
      const y2 = Math.sin(angle) * (ringRadius + 30);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `hsl(${hue2}, 90%, 65%)`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();

    // Kinetic Particle Explosion synced with progress
    const particleCount = 40;
    for (let i = 0; i < particleCount; i++) {
      const pAngle = (i / particleCount) * Math.PI * 2 + progress * Math.PI * 2;
      const pDist = 80 + ((progress * 500 + i * 20) % 350);
      const px = centerX + Math.cos(pAngle) * pDist;
      const py = centerY + Math.sin(pAngle) * pDist;
      const pSize = 3 + (i % 5);

      ctx.beginPath();
      ctx.arc(px, py, pSize, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue2 + i * 5}, 100%, 70%, ${0.8 - pDist / 400})`;
      ctx.fill();
    }

    // Floating UI HUD Overlay rendered in Canvas
    ctx.shadowBlur = 0;

    // Badge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.roundRect?.(40, 40, 180, 36, 18) || ctx.fillRect(40, 40, 180, 36);
    ctx.fill();
    ctx.strokeStyle = `hsl(${hue1}, 100%, 60%)`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = `hsl(${hue1}, 100%, 75%)`;
    ctx.textAlign = 'center';
    ctx.fillText(badgeText, 130, 63);

    // Center Title
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(title, centerX, height - 90);

    // Timecode + Frame Counter
    const formatTime = (s: number) => {
      const mins = Math.floor(s / 60);
      const secs = Math.floor(s % 60);
      const ms = Math.floor((s % 1) * 100);
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
    };

    ctx.font = '600 16px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`TIMECODE: ${formatTime(currentTime)}  |  FRAME: ${frameNumber}  |  PROGRESS: ${(progress * 100).toFixed(1)}%`, centerX, height - 55);

    // Bottom Progress Bar
    const barWidth = width - 100;
    const barX = 50;
    const barY = height - 30;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.roundRect?.(barX, barY, barWidth, 8, 4) || ctx.fillRect(barX, barY, barWidth, 8);
    ctx.fill();

    ctx.fillStyle = `hsl(${hue1}, 100%, 60%)`;
    ctx.shadowColor = `hsl(${hue1}, 100%, 50%)`;
    ctx.shadowBlur = 10;
    ctx.roundRect?.(barX, barY, barWidth * progress, 8, 4) || ctx.fillRect(barX, barY, barWidth * progress, 8);
    ctx.fill();

  }, [currentTime, duration, title, badgeText]);

  return (
    <div className={`relative w-full h-full bg-slate-950 rounded-xl overflow-hidden shadow-2xl flex items-center justify-center ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full object-contain" />
    </div>
  );
};
