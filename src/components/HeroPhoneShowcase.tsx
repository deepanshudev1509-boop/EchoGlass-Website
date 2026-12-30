import { useMemo, useState } from 'react';
import type { GitHubScreenshot } from '../lib/github';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroPhoneShowcaseProps {
  screenshots: GitHubScreenshot[];
  latestReleaseBody?: string;
  versionLabel?: string;
  heroFallbackSrc: string;
  onSelectScreenshot: (index: number) => void;
}

interface LoopItem {
  key: string;
  shot: GitHubScreenshot;
  originalIndex: number;
  floatClass: string;
}

export function HeroPhoneShowcase({
  screenshots,
  latestReleaseBody,
  versionLabel,
  heroFallbackSrc,
  onSelectScreenshot,
}: HeroPhoneShowcaseProps) {
  const [paused, setPaused] = useState(false);

  const loopItems = useMemo<LoopItem[]>(() => {
    if (screenshots.length === 0) return [];

    // Repeat the base sequence until one half is wide enough to fill the viewport with zero gap
    const base: Array<{ shot: GitHubScreenshot; originalIndex: number }> = [];
    while (base.length < 4) {
      screenshots.forEach((shot, originalIndex) => {
        base.push({ shot, originalIndex });
      });
    }

    // Duplicate the base sequence so translate3d(-50%, 0, 0) wraps seamlessly
    const doubled = [...base, ...base];
    return doubled.map((entry, idx) => ({
      key: `${entry.shot.sha}-${idx}`,
      shot: entry.shot,
      originalIndex: entry.originalIndex,
      floatClass: idx % 2 === 0 ? 'hero-float-a' : 'hero-float-b',
    }));
  }, [screenshots]);

  if (screenshots.length === 0) {
    return (
      <div className="glass-surface relative flex w-full overflow-hidden rounded-3xl p-2">
        <div
          className="hero-float-a relative h-full min-h-[280px] w-full overflow-hidden rounded-2xl bg-black sm:min-h-[380px]"
          style={{ animationPlayState: paused ? 'paused' : 'running' }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onTouchCancel={() => setPaused(false)}
        >
          <ImageWithFallback
            src={heroFallbackSrc}
            alt="EchoGlass Music app"
            loading="eager"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
          />
          {latestReleaseBody && (
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <p className="text-xs font-medium text-blue-300">
                What&apos;s new in {versionLabel}
              </p>
              <p className="mt-1 line-clamp-2 text-sm text-slate-100">
                {latestReleaseBody.replace(/\r?\n/g, ' ')}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const playState = paused ? 'paused' : 'running';

  return (
    <div
      className="glass-surface relative flex w-full flex-col justify-center overflow-hidden rounded-3xl py-7 sm:py-9"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onTouchCancel={() => setPaused(false)}
      aria-label="EchoGlass Music app screenshots showcase"
    >
      {/* Subtle cobalt ambient glow behind phone frames */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(59,130,246,0.22),transparent_68%)]"
      />

      {/* Edge fade masks so phone frames enter and leave smoothly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#020408]/95 to-transparent sm:w-14"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#020408]/95 to-transparent sm:w-14"
      />

      <div className="relative overflow-hidden py-3">
        <div
          className="hero-marquee-track"
          style={{ animationPlayState: playState }}
        >
          {loopItems.map((item) => (
            <div
              key={item.key}
              className={`shrink-0 pr-4 sm:pr-5 ${item.floatClass}`}
              style={{ animationPlayState: playState }}
            >
              <button
                type="button"
                onClick={() => onSelectScreenshot(item.originalIndex)}
                aria-label={`View EchoGlass Music app screenshot ${item.originalIndex + 1}`}
                className="group relative block w-[156px] rounded-[1.85rem] border border-blue-200/25 bg-[#050912] p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.68),0_0_28px_rgba(59,130,246,0.14)] transition-transform duration-300 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 sm:w-[178px] sm:rounded-[2rem]"
              >
                {/* Phone speaker / camera pill notch */}
                <div
                  aria-hidden="true"
                  className="mx-auto mb-1.5 h-1.5 w-11 rounded-full bg-white/15"
                />
                <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[1.45rem] bg-black sm:rounded-[1.6rem]">
                  <ImageWithFallback
                    src={item.shot.download_url}
                    alt="EchoGlass Music app"
                    loading="eager"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[1.45rem] ring-1 ring-inset ring-white/10 sm:rounded-[1.6rem]"
                  />
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {latestReleaseBody && versionLabel && (
        <div className="relative z-10 mt-3 px-6 text-center">
          <p className="text-xs font-medium text-blue-300">
            What&apos;s new in {versionLabel}
          </p>
          <p className="mx-auto mt-1 line-clamp-1 max-w-md text-xs text-slate-300">
            {latestReleaseBody.replace(/\r?\n/g, ' ')}
          </p>
        </div>
      )}
    </div>
  );
}
