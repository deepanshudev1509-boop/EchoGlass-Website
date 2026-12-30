import { ArrowLeftRight } from 'lucide-react';
import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import type { GitHubScreenshot } from '../lib/github';
import { ImageWithFallback } from './ImageWithFallback';

interface BeforeAfterSliderProps {
  screenshots: GitHubScreenshot[];
  fallbackSrc: string;
}

export function BeforeAfterSlider({
  screenshots,
  fallbackSrc,
}: BeforeAfterSliderProps) {
  const { t } = useWebsiteSettings();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [position, setPosition] = useState(50);

  const imageSrc = screenshots[0]?.download_url || fallbackSrc;

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, pct)));
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section
      id="compare"
      aria-labelledby="compare-heading"
      className="border-t border-white/10 py-20"
    >
      <div className="max-w-2xl">
        <h2
          id="compare-heading"
          className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
        >
          {t.beforeAfterTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          {t.beforeAfterSubtitle}
        </p>
      </div>

      <div className="glass-surface mt-8 rounded-3xl p-3 sm:p-4">
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          tabIndex={0}
          aria-label="Compare old plain look and new liquid glass look"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(position)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setPosition((p) => Math.max(4, p - 4));
            if (e.key === 'ArrowRight') setPosition((p) => Math.min(96, p + 4));
          }}
          className="relative mx-auto aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl bg-[#05080f] touch-none sm:aspect-[16/9]"
        >
          {/* Right / Base Layer: New Liquid Glass Look */}
          <div className="absolute inset-0">
            <ImageWithFallback
              src={imageSrc}
              alt="EchoGlass Music app"
              className="h-full w-full object-cover saturate-[1.22] contrast-[1.06]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 70% 28%, rgba(var(--accent-rgb, 37, 99, 235), 0.32), transparent 62%), linear-gradient(135deg, rgba(var(--accent-light-rgb, 147, 197, 253), 0.14), rgba(0, 0, 0, 0.25))',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-2xl border border-white/25 bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-[1px]"
            />
            <span className="pointer-events-none absolute right-4 top-4 rounded-lg border border-white/25 bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              {t.newGlassLook}
            </span>
          </div>

          {/* Left / Clipped Layer: Old Plain Look */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <ImageWithFallback
              src={imageSrc}
              alt="EchoGlass Music app"
              className="h-full w-full object-cover grayscale contrast-[0.82] brightness-[0.68]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#1a1c20]/40"
            />
            <span className="pointer-events-none absolute left-4 top-4 rounded-lg border border-white/15 bg-zinc-900/85 px-3 py-1.5 text-xs font-semibold text-zinc-200">
              {t.oldPlainLook}
            </span>
          </div>

          {/* Vertical divider line & draggable knob */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/90 shadow-[0_0_16px_rgba(255,255,255,0.75)]"
            style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
          >
            <div
              className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 text-white shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent-bright, #2563eb) 0%, var(--accent-deep, #1e40af) 100%)',
              }}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
