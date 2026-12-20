import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function SnowfallOverlay() {
  const { theme } = useTheme();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (theme !== 'snowy') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const flakeCount = Math.min(115, Math.max(60, Math.floor((width * height) / 16000)));
    const flakes = Array.from({ length: flakeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.2 + Math.random() * 3.1,
      speedY: 0.45 + Math.random() * 1.15,
      driftX: (Math.random() - 0.5) * 0.45,
      phase: Math.random() * Math.PI * 2 + i * 0.1,
      alpha: 0.35 + Math.random() * 0.55,
      glint: i % 6 === 0,
    }));

    let tick = 0;
    const render = () => {
      if (document.hidden) {
        animId = requestAnimationFrame(render);
        return;
      }

      tick += 0.014;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += f.driftX + Math.sin(tick + f.phase) * 0.42;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        else if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        if (f.glint) {
          ctx.fillStyle = `rgba(186, 230, 253, ${Math.min(1, f.alpha + 0.18)})`;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(125, 211, 252, 0.85)';
        } else {
          ctx.fillStyle = `rgba(240, 249, 255, ${f.alpha})`;
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [theme]);

  if (theme !== 'snowy') return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 z-20 bg-gradient-to-b from-sky-400/10 via-cyan-300/5 to-transparent"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      />
    </>
  );
}
