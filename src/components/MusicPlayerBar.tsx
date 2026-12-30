import { ExternalLink, X } from 'lucide-react';
import type { SongItem } from '../lib/songsService';

interface MusicPlayerBarProps {
  song: SongItem | null;
  onClose: () => void;
}

export function MusicPlayerBar({ song, onClose }: MusicPlayerBarProps) {
  if (!song) return null;

  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
    song.youtubeId
  )}?autoplay=1&rel=0&modestbranding=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(song.youtubeId)}`;

  return (
    <div
      role="region"
      aria-label={`Now playing ${song.title}`}
      className="fixed bottom-4 right-4 left-4 z-50 mx-auto max-w-md overflow-hidden rounded-2xl border border-blue-300/25 bg-[#040914]/95 shadow-2xl backdrop-blur-2xl sm:left-auto sm:w-[360px]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-blue-200/10 px-4 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{song.title}</p>
          <p className="truncate text-xs text-slate-400">
            {song.artist}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {song.category}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open on YouTube"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close player"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="aspect-video w-full bg-black">
        <iframe
          key={song.youtubeId}
          src={embedUrl}
          title={song.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}
