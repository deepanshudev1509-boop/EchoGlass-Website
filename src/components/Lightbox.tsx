import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { GitHubScreenshot } from '../lib/github';
import { ImageWithFallback } from './ImageWithFallback';

interface LightboxProps {
  items: GitHubScreenshot[];
  currentIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function Lightbox({ items, currentIndex, onClose, onChangeIndex }: LightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < items.length - 1;
  const current = items[currentIndex];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onChangeIndex(currentIndex - 1);
      if (e.key === 'ArrowRight' && hasNext) onChangeIndex(currentIndex + 1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [currentIndex, hasPrev, hasNext, onClose, onChangeIndex]);

  if (!current) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchEndX.current = null;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const delta = touchStartX.current - touchEndX.current;
    if (Math.abs(delta) > 48) {
      if (delta > 0 && hasNext) {
        onChangeIndex(currentIndex + 1);
      } else if (delta < 0 && hasPrev) {
        onChangeIndex(currentIndex - 1);
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Screenshot viewer"
      className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-2xl"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center justify-between px-4 py-4 sm:px-6">
        <div className="text-sm text-slate-300 tabular-nums">
          <span>{currentIndex + 1}</span>
          <span className="mx-1.5 text-slate-600">/</span>
          <span>{items.length}</span>
          <span className="mx-2 text-slate-700" aria-hidden="true">·</span>
          <span className="truncate max-w-[180px] inline-block align-bottom text-slate-400">
            {current.name}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close full-screen viewer"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 pb-8 sm:px-16">
        {hasPrev && (
          <button
            type="button"
            onClick={() => onChangeIndex(currentIndex - 1)}
            aria-label="Previous screenshot"
            className="hidden sm:inline-flex absolute left-5 h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-slate-950/70 text-white backdrop-blur-md transition-colors hover:bg-blue-600/40"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <div className="flex max-h-[78vh] w-full max-w-4xl items-center justify-center">
          <ImageWithFallback
            src={current.download_url}
            alt={`EchoGlass app screenshot ${currentIndex + 1}`}
            className="max-h-[78vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            fallbackClassName="h-[60vh] w-[300px] rounded-2xl"
          />
        </div>

        {hasNext && (
          <button
            type="button"
            onClick={() => onChangeIndex(currentIndex + 1)}
            aria-label="Next screenshot"
            className="hidden sm:inline-flex absolute right-5 h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-slate-950/70 text-white backdrop-blur-md transition-colors hover:bg-blue-600/40"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-center gap-4 pb-6 sm:hidden">
        <button
          type="button"
          onClick={() => hasPrev && onChangeIndex(currentIndex - 1)}
          disabled={!hasPrev}
          aria-label="Previous screenshot"
          className="inline-flex h-11 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-4 text-sm text-white disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>
        <button
          type="button"
          onClick={() => hasNext && onChangeIndex(currentIndex + 1)}
          disabled={!hasNext}
          aria-label="Next screenshot"
          className="inline-flex h-11 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-4 text-sm text-white disabled:opacity-35"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
