import { useEffect, useRef } from 'react';
import { usePortalMode } from '../context/usePortalMode';

const CELL_W = 14;
const CELL_H = 22;
const GLYPHS = ['.', ':', '+', '=', '#', '@', '|', '-'] as const;

export function BoundaryFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isM10Preview } = usePortalMode();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let inView = true;
    let tick = 0;
    let lastDraw = 0;

    const readThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        rule: styles.getPropertyValue('--color-rule-2').trim(),
        muted: styles.getPropertyValue('--color-muted').trim(),
        accent: styles.getPropertyValue('--color-accent').trim(),
        cloud: styles.getPropertyValue('--color-cloud').trim(),
        danger: styles.getPropertyValue('--color-danger').trim(),
      };
    };

    let palette = readThemeColors();

    const observer = new MutationObserver(() => {
      palette = readThemeColors();
      if (reducedMotion) drawFrame(0);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(tick);
    };

    const drawFrame = (step: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      ctx.clearRect(0, 0, w, h);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      const cols = Math.floor(w / CELL_W);
      const rows = Math.floor(h / CELL_H);
      const gateCol = Math.floor(cols * 0.54);

      for (let r = 0; r < rows; r++) {
        const y = r * CELL_H + CELL_H / 2;
        const rowOffset = (r * 7) % 19;

        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W + CELL_W / 2;

          // Keep text region on the left clean and legible
          const fadeRight = Math.max(0, (c - cols * 0.34) / (cols * 0.66));
          if (fadeRight <= 0.04) continue;

          if (c === gateCol) {
            ctx.globalAlpha = 0.28 * fadeRight;
            ctx.fillStyle = isM10Preview ? palette.cloud : palette.accent;
            ctx.fillText('|', x, y);
            continue;
          }

          const phase = (c + rowOffset - Math.floor(step * 0.35)) % 17;
          const seed = Math.abs(Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233));

          if (c > gateCol && !isM10Preview && seed > 0.28) {
            // In M1-E-R1, only deterministic offline symbols appear past the gate
            if (r % 3 === 0 && (c - gateCol) % 4 === 0) {
              ctx.globalAlpha = 0.14 * fadeRight;
              ctx.fillStyle = palette.muted;
              ctx.fillText('.', x, y);
            }
            continue;
          }

          if (phase === 0 && seed > 0.42) {
            ctx.globalAlpha = (c < gateCol ? 0.24 : 0.32) * fadeRight;
            ctx.fillStyle =
              c === gateCol - 1 && r % 5 === 2
                ? palette.danger
                : isM10Preview
                  ? palette.cloud
                  : palette.accent;
            ctx.fillText(GLYPHS[(r + c) % 4 + 2], x, y);
          } else if (seed > 0.68) {
            ctx.globalAlpha = 0.12 * fadeRight;
            ctx.fillStyle = palette.rule;
            ctx.fillText(GLYPHS[(r * 3 + c) % 3], x, y);
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    resize();
    window.addEventListener('resize', resize);

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);
      if (!inView || document.hidden || reducedMotion) return;
      if (now - lastDraw < 55) return; // ~18fps low-overhead telemetry tick
      lastDraw = now;
      tick += 1;
      drawFrame(tick);
    };

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      drawFrame(12);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
      io.disconnect();
    };
  }, [isM10Preview]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
