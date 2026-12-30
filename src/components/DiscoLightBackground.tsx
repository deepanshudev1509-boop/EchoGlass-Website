import { useEffect, useRef } from 'react';
import {
  DISCO_LIGHT_COLORS,
  type WebsiteLightSettings,
} from '../lib/websiteSettings';

interface DiscoLightBackgroundProps {
  settings: WebsiteLightSettings;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  colorIdx: number;
  rot: number;
  vrot: number;
}

function getPalette(colorId: WebsiteLightSettings['color']): string[] {
  return (
    DISCO_LIGHT_COLORS.find((c) => c.id === colorId)?.palette ??
    DISCO_LIGHT_COLORS[0].palette
  );
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(x, y + topCurveHeight);
  ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
  ctx.bezierCurveTo(
    x - size / 2,
    y + (size + topCurveHeight) / 2,
    x,
    y + (size + topCurveHeight) / 1.1,
    x,
    y + size
  );
  ctx.bezierCurveTo(
    x,
    y + (size + topCurveHeight) / 1.1,
    x + size / 2,
    y + (size + topCurveHeight) / 2,
    x + size / 2,
    y + topCurveHeight
  );
  ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
  ctx.closePath();
  ctx.fill();
}

export function DiscoLightBackground({ settings }: DiscoLightBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let tabHidden = document.hidden;

    const seedParticles = (count = 54) => {
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * Math.max(width, 1),
        y: Math.random() * Math.max(height, 1),
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.35 + Math.random() * 0.85,
        size: 1.5 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        colorIdx: i % 8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.04,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) seedParticles(width < 640 ? 38 : 60);
    };

    const handleVisibility = () => {
      tabHidden = document.hidden;
      lastTime = performance.now();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    const drawFrame = (now: number) => {
      rafId = requestAnimationFrame(drawFrame);

      const s = settingsRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (tabHidden) return;

      ctx.clearRect(0, 0, width, height);
      if (!s.enabled) return;

      const speed = prefersReduced ? 0.05 : s.speed;
      elapsed += dt * speed;
      const t = elapsed;
      const alpha = Math.min(0.65, Math.max(0.06, s.brightness * 0.52));
      const palette = getPalette(s.color);
      const col = (i: number, a: number) => `rgba(${palette[i % palette.length]}, ${a})`;

      switch (s.style) {
        case 'rotating-beams': {
          const cx = width * 0.5;
          const cy = height * 0.12;
          const radius = Math.hypot(width, height) * 0.95;
          const beamCount = 6;
          for (let i = 0; i < beamCount; i++) {
            const angle = t * 0.35 + (i * Math.PI * 2) / beamCount;
            const spread = 0.16;
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
            grad.addColorStop(0, col(i, alpha * 0.65));
            grad.addColorStop(0.55, col(i, alpha * 0.16));
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, radius, angle - spread, angle + spread);
            ctx.closePath();
            ctx.fill();
          }
          break;
        }

        case 'moving-spotlights': {
          const spots = 4;
          for (let i = 0; i < spots; i++) {
            const sx = width * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.5 + i * 1.9)));
            const sy = height * (0.25 + 0.5 * (0.5 + 0.5 * Math.cos(t * 0.42 + i * 2.3)));
            const r = Math.max(width, height) * 0.38;
            const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
            grad.addColorStop(0, col(i, alpha * 0.62));
            grad.addColorStop(0.5, col(i, alpha * 0.14));
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }

        case 'falling-stars': {
          particles.forEach((p, i) => {
            p.x -= dt * speed * 95 * (0.6 + p.vy * 0.6);
            p.y += dt * speed * 145 * (0.6 + p.vy * 0.6);
            if (p.y > height + 40 || p.x < -60) {
              p.x = Math.random() * width * 1.25;
              p.y = -20 - Math.random() * 80;
            }
            const len = 26 + p.size * 8;
            const grad = ctx.createLinearGradient(p.x, p.y, p.x + len * 0.7, p.y - len);
            grad.addColorStop(0, col(i, alpha * 1.15));
            grad.addColorStop(1, col(i, 0));
            ctx.strokeStyle = grad;
            ctx.lineWidth = Math.max(1, p.size * 0.42);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + len * 0.7, p.y - len);
            ctx.stroke();
          });
          break;
        }

        case 'rising-bubbles': {
          particles.slice(0, 32).forEach((p, i) => {
            p.y -= dt * speed * 38 * p.vy;
            const wobble = Math.sin(t * 1.2 + p.phase) * 18;
            if (p.y < -40) {
              p.y = height + 30;
              p.x = Math.random() * width;
            }
            const r = 8 + p.size * 4.5;
            ctx.strokeStyle = col(i, alpha * 0.75);
            ctx.fillStyle = col(i, alpha * 0.14);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(p.x + wobble, p.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
          break;
        }

        case 'neon-waves': {
          const waves = 4;
          for (let w = 0; w < waves; w++) {
            const baseY = height * (0.28 + w * 0.16);
            ctx.strokeStyle = col(w, alpha * 0.85);
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let x = 0; x <= width; x += 18) {
              const y =
                baseY +
                Math.sin(x * 0.006 + t * (1.1 + w * 0.25) + w) * 34 +
                Math.cos(x * 0.003 - t * 0.65 + w) * 16;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          break;
        }

        case 'laser-lines': {
          const lines = 7;
          const anchorX = width * 0.5;
          for (let i = 0; i < lines; i++) {
            const sweep = Math.sin(t * (0.65 + i * 0.11) + i * 1.15);
            const endX = width * (0.5 + sweep * 0.62);
            const grad = ctx.createLinearGradient(anchorX, 0, endX, height);
            grad.addColorStop(0, col(i, alpha * 0.85));
            grad.addColorStop(1, col(i, alpha * 0.08));
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(anchorX, -10);
            ctx.lineTo(endX, height + 10);
            ctx.stroke();
          }
          break;
        }

        case 'glowing-dots': {
          particles.slice(0, 42).forEach((p, i) => {
            const pulse = 0.35 + 0.65 * Math.sin(t * 1.5 + p.phase);
            const r = 4 + p.size * 3 * pulse;
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.2);
            grad.addColorStop(0, col(i, alpha * 0.9 * pulse));
            grad.addColorStop(1, col(i, 0));
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r * 2.2, 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        case 'rainbow-sweep': {
          const offset = (t * 0.18) % 1;
          const grad = ctx.createLinearGradient(0, 0, width, height);
          for (let i = 0; i <= 5; i++) {
            const stop = i / 5;
            const cIdx = Math.floor((offset * palette.length + i) % palette.length);
            grad.addColorStop(stop, col(cIdx, alpha * 0.42));
          }
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
          break;
        }

        case 'pulsing-circles': {
          const cx = width * 0.5;
          const cy = height * 0.45;
          const maxR = Math.max(width, height) * 0.62;
          const count = 5;
          for (let i = 0; i < count; i++) {
            const prog = (t * 0.25 + i / count) % 1;
            const r = prog * maxR;
            ctx.strokeStyle = col(i, alpha * (1 - prog) * 0.95);
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }

        case 'fireflies': {
          particles.slice(0, 34).forEach((p, i) => {
            p.x += Math.sin(t * 0.8 + p.phase) * dt * 26 * speed;
            p.y += Math.cos(t * 0.7 + p.phase * 1.3) * dt * 22 * speed;
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;
            const glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.1 + p.phase), 2);
            const r = 10 + p.size * 3.5;
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
            grad.addColorStop(0, col(i, alpha * 1.15 * glow));
            grad.addColorStop(1, col(i, 0));
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        case 'snow-fall': {
          particles.forEach((p, i) => {
            p.y += dt * speed * (30 + p.vy * 42);
            p.x += Math.sin(t + p.phase) * dt * speed * 20;
            if (p.y > height + 12) {
              p.y = -12;
              p.x = Math.random() * width;
            }
            ctx.fillStyle = col(i, alpha * 0.85);
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(1.2, p.size * 0.65), 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        case 'rain-drops': {
          particles.forEach((p, i) => {
            p.y += dt * speed * (260 + p.vy * 180);
            if (p.y > height + 24) {
              p.y = -24;
              p.x = Math.random() * width;
            }
            ctx.strokeStyle = col(i, alpha * 0.7);
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 2, p.y + 18 + p.size * 2);
            ctx.stroke();
          });
          break;
        }

        case 'confetti': {
          particles.slice(0, 44).forEach((p, i) => {
            p.y += dt * speed * (48 + p.vy * 54);
            p.x += Math.sin(t * 1.4 + p.phase) * dt * speed * 28;
            p.rot += p.vrot * speed * 60 * dt;
            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * width;
            }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = col(i, alpha * 0.82);
            ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
            ctx.restore();
          });
          break;
        }

        case 'equalizer-bars': {
          const barCount = width < 640 ? 18 : 34;
          const gap = 6;
          const barW = Math.max(4, (width - gap * (barCount - 1)) / barCount);
          for (let i = 0; i < barCount; i++) {
            const norm =
              0.2 +
              0.8 *
                Math.abs(
                  Math.sin(t * 2.2 + i * 0.45) * 0.6 +
                    Math.cos(t * 1.3 + i * 0.9) * 0.4
                );
            const barH = Math.min(height * 0.42, 48 + norm * height * 0.3);
            const x = i * (barW + gap);
            const grad = ctx.createLinearGradient(0, height, 0, height - barH);
            grad.addColorStop(0, col(i, alpha * 0.62));
            grad.addColorStop(1, col(i + 1, alpha * 0.08));
            ctx.fillStyle = grad;
            ctx.fillRect(x, height - barH, barW, barH);
          }
          break;
        }

        case 'spinning-rings': {
          const cx = width * 0.5;
          const cy = height * 0.45;
          const rings = 5;
          for (let i = 0; i < rings; i++) {
            const rx = (width < 640 ? 90 : 150) + i * 62;
            const ry = rx * (0.45 + 0.15 * Math.sin(t + i));
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(t * (0.28 + i * 0.08) * (i % 2 === 0 ? 1 : -1));
            ctx.strokeStyle = col(i, alpha * 0.72);
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          break;
        }

        case 'floating-hearts': {
          particles.slice(0, 22).forEach((p, i) => {
            p.y -= dt * speed * (32 + p.vy * 30);
            const drift = Math.sin(t * 1.1 + p.phase) * 16;
            if (p.y < -36) {
              p.y = height + 30;
              p.x = Math.random() * width;
            }
            ctx.fillStyle = col(i, alpha * 0.55);
            drawHeart(ctx, p.x + drift, p.y, 12 + p.size * 2.5);
          });
          break;
        }

        case 'lightning-glow': {
          const pulse = Math.pow(Math.max(0, Math.sin(t * 1.9) * Math.sin(t * 4.7)), 6);
          const cx = width * (0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.45)));
          const cy = height * 0.25;
          const r = Math.max(width, height) * 0.6;
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          grad.addColorStop(0, col(0, alpha * (0.25 + pulse * 0.95)));
          grad.addColorStop(0.5, col(2, alpha * (0.1 + pulse * 0.35)));
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
          break;
        }

        case 'aurora-waves': {
          const ribbons = 3;
          for (let r = 0; r < ribbons; r++) {
            const bandY = height * (0.22 + r * 0.14);
            const grad = ctx.createLinearGradient(0, bandY - 90, 0, bandY + 120);
            grad.addColorStop(0, col(r, 0));
            grad.addColorStop(0.5, col(r, alpha * 0.45));
            grad.addColorStop(1, col(r + 2, 0));
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, bandY + 120);
            for (let x = 0; x <= width; x += 28) {
              const y =
                bandY +
                Math.sin(x * 0.004 + t * (0.55 + r * 0.15) + r * 2) * 44;
              ctx.lineTo(x, y - 40);
            }
            ctx.lineTo(width, bandY + 130);
            ctx.closePath();
            ctx.fill();
          }
          break;
        }

        case 'galaxy-stars': {
          const cx = width * 0.5;
          const cy = height * 0.48;
          particles.forEach((p, i) => {
            const dist = Math.hypot(p.x - cx, p.y - cy) + 20;
            const angle = Math.atan2(p.y - cy, p.x - cx) + t * (0.08 + 18 / dist) * 0.18;
            const x = cx + Math.cos(angle) * dist * 0.85;
            const y = cy + Math.sin(angle) * dist * 0.65;
            const twinkle = 0.4 + 0.6 * Math.sin(t * 2 + p.phase);
            ctx.fillStyle = col(i, alpha * 0.9 * twinkle);
            ctx.beginPath();
            ctx.arc(x, y, Math.max(1, p.size * 0.48), 0, Math.PI * 2);
            ctx.fill();
          });
          break;
        }

        case 'disco-ball-sparkle': {
          const cx = width * 0.5;
          const cy = height * 0.2;
          const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 220);
          core.addColorStop(0, col(0, alpha * 0.42));
          core.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(cx, cy, 220, 0, Math.PI * 2);
          ctx.fill();

          particles.slice(0, 38).forEach((p, i) => {
            const sparkle = Math.pow(0.5 + 0.5 * Math.sin(t * 3.2 + p.phase * 2), 4);
            if (sparkle < 0.15) return;
            const len = (5 + p.size * 3.2) * sparkle;
            ctx.strokeStyle = col(i, alpha * 1.15 * sparkle);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(p.x - len, p.y);
            ctx.lineTo(p.x + len, p.y);
            ctx.moveTo(p.x, p.y - len);
            ctx.lineTo(p.x, p.y + len);
            ctx.stroke();
          });
          break;
        }
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
      style={{ opacity: settings.enabled ? 1 : 0 }}
    />
  );
}
