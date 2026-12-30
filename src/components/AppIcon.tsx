import { Music2 } from 'lucide-react';
import { useState } from 'react';
import { getAppIconUrl } from '../lib/github';

interface AppIconProps {
  className?: string;
  cacheBust?: number;
  alt?: string;
}

export function AppIcon({
  className = 'h-16 w-16 rounded-[1.2rem]',
  cacheBust,
  alt = 'EchoGlass Music app',
}: AppIconProps) {
  const [localSeed] = useState(
    () => Date.now() + Math.floor(Math.random() * 1_000_000_000)
  );
  const [failedSeed, setFailedSeed] = useState<number | null>(null);

  const activeSeed = cacheBust ?? localSeed;
  const iconUrl = getAppIconUrl(activeSeed);
  const showFallback = failedSeed === activeSeed;

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-blue-200/25 bg-[#071122] shadow-[0_14px_34px_rgba(0,0,0,0.6),0_0_24px_rgba(59,130,246,0.28)] ${className}`}
    >
      {showFallback ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/40 via-blue-900/60 to-[#050912]"
        >
          <Music2 className="h-[46%] w-[46%] text-blue-100 drop-shadow-[0_0_12px_rgba(96,165,250,0.7)]" />
        </div>
      ) : (
        <img
          key={iconUrl}
          src={iconUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailedSeed(activeSeed)}
          className="h-full w-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15"
      />
    </div>
  );
}
