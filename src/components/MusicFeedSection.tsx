import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  MUSIC_CATEGORIES,
  QUOTA_REACHED_MESSAGE,
  SEARCH_MIN_LENGTH,
  type MusicCategory,
} from '../config/musicConfig';
import { formatDate } from '../lib/github';
import type { SongItem } from '../lib/songsService';
import { ImageWithFallback } from './ImageWithFallback';

interface MusicFeedSectionProps {
  latestSongs: SongItem[];
  songsByCategory: Record<MusicCategory, SongItem[]>;
  totalSongCount: number;
  refreshing: boolean;
  quotaReached: boolean;
  onRefresh: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  searchResults: SongItem[];
  searching: boolean;
  hasSearched: boolean;
  activeSongId?: string | null;
  onPlaySong: (song: SongItem) => void;
}

function SongCard({
  song,
  isPlaying,
  onPlay,
}: {
  song: SongItem;
  isPlaying: boolean;
  onPlay: (song: SongItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onPlay(song)}
      className={`group flex w-[216px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:w-[236px] ${
        isPlaying
          ? 'border-blue-400/60 bg-blue-500/15'
          : 'border-blue-200/12 bg-[#060b14]/85 hover:border-blue-300/35'
      }`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <ImageWithFallback
          src={song.thumbnail}
          alt={song.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
        />
        <span
          className={`absolute bottom-2.5 right-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-transform duration-150 group-hover:scale-105 ${
            isPlaying
              ? 'border-blue-300/60 bg-blue-500 text-white'
              : 'border-white/20 bg-black/70 text-white'
          }`}
        >
          <Play className="h-4 w-4 fill-current translate-x-[1px]" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-white group-hover:text-blue-200">
          {song.title}
        </p>
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
          <span className="truncate">{song.artist}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 text-blue-300/90">{song.category}</span>
        </div>
        {song.addedAt && (
          <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {formatDate(song.addedAt)}
          </p>
        )}
      </div>
    </button>
  );
}

function SongCarouselRow({
  title,
  songs,
  activeSongId,
  onPlaySong,
}: {
  title: string;
  songs: SongItem[];
  activeSongId?: string | null;
  onPlaySong: (song: SongItem) => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);

  if (songs.length === 0) return null;

  const scrollRow = (dir: 'prev' | 'next') => {
    if (!rowRef.current) return;
    const distance = Math.min(480, rowRef.current.clientWidth * 0.8);
    rowRef.current.scrollBy({
      left: dir === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2.5">
          <h3 className="font-display text-xl font-semibold text-white">{title}</h3>
          <span className="text-xs text-slate-500 tabular-nums">{songs.length}</span>
        </div>
        {songs.length > 2 && (
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollRow('prev')}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200/15 bg-slate-950/60 text-slate-300 hover:bg-blue-600/20 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRow('next')}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200/15 bg-slate-950/60 text-slate-300 hover:bg-blue-600/20 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={rowRef}
        className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {songs.map((song) => (
          <SongCard
            key={song.youtubeId}
            song={song}
            isPlaying={activeSongId === song.youtubeId}
            onPlay={onPlaySong}
          />
        ))}
      </div>
    </div>
  );
}

export function MusicFeedSection({
  latestSongs,
  songsByCategory,
  totalSongCount,
  refreshing,
  quotaReached,
  onRefresh,
  searchQuery,
  onSearchChange,
  searchResults,
  searching,
  hasSearched,
  activeSongId,
  onPlaySong,
}: MusicFeedSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MusicCategory>('All');
  const trimmedSearch = searchQuery.trim();
  const isSearchMode = trimmedSearch.length >= SEARCH_MIN_LENGTH;

  const visibleCategories =
    selectedCategory === 'All' ? MUSIC_CATEGORIES : [selectedCategory];

  return (
    <section id="songs" className="border-t border-blue-200/10 py-16">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Sabse Naye Gaane
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Fresh tracks synced from songs.json, YouTube channels, and cached category feeds.
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-[300px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search songs or artists (min 3 letters)"
              aria-label="Search songs or artists"
              className="glass-input h-11 w-full rounded-xl pl-10 pr-9 text-sm placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh songs"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-blue-200/15 bg-white/[0.04] px-3.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.09] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Quota reached gentle message — never shows error codes or blank screen */}
      {quotaReached && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-blue-300/20 bg-blue-500/10 px-4 py-2.5 text-xs text-blue-200"
        >
          {QUOTA_REACHED_MESSAGE}
        </p>
      )}

      {/* Search Results mode */}
      {isSearchMode ? (
        <div className="mt-8">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            {searching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                <span>Searching &ldquo;{trimmedSearch}&rdquo;...</span>
              </>
            ) : (
              <span>
                Results for &ldquo;{trimmedSearch}&rdquo;
                <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                <span className="tabular-nums">{searchResults.length}</span>
              </span>
            )}
          </div>

          {!searching && hasSearched && searchResults.length === 0 ? (
            <div className="glass-surface-subtle mt-5 rounded-2xl p-6 text-sm text-slate-300">
              {quotaReached
                ? QUOTA_REACHED_MESSAGE
                : 'No matching songs found in cache yet. Add free YouTube API keys in src/config/musicConfig.ts to enable live YouTube search.'}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {searchResults.map((song) => (
                <button
                  key={song.youtubeId}
                  type="button"
                  onClick={() => onPlaySong(song)}
                  className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-transform duration-200 hover:-translate-y-0.5 ${
                    activeSongId === song.youtubeId
                      ? 'border-blue-400/60 bg-blue-500/15'
                      : 'border-blue-200/12 bg-[#060b14]/85 hover:border-blue-300/35'
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black">
                    <ImageWithFallback
                      src={song.thumbnail}
                      alt={song.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white">
                      <Play className="h-3.5 w-3.5 fill-current translate-x-[1px]" />
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="line-clamp-2 text-sm font-medium text-white group-hover:text-blue-200">
                      {song.title}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-400">
                      {song.artist}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {song.category}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Short hint while typing 1-2 chars */}
          {trimmedSearch.length > 0 && trimmedSearch.length < SEARCH_MIN_LENGTH && (
            <p className="mt-3 text-xs text-slate-400">
              Type at least {SEARCH_MIN_LENGTH} letters to search.
            </p>
          )}

          {totalSongCount === 0 ? (
            <div className="glass-surface-subtle mt-8 rounded-2xl p-6 sm:p-8">
              <p className="font-display text-lg font-semibold text-white">
                {refreshing ? 'Loading fresh tracks...' : 'Ready for fresh songs'}
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                Add <code className="text-blue-300">songs.json</code> to{' '}
                <code className="text-slate-300">deepanshudev1509-boop/EchoGlass1</code>, or paste
                YouTube channel IDs / API keys inside{' '}
                <code className="text-blue-300">src/config/musicConfig.ts</code>. Once loaded,
                tracks are cached locally and mixed into every category automatically.
              </p>
            </div>
          ) : (
            <>
              {/* Sabse Naye Gaane row (songs.json newest first + channel RSS mixed) */}
              {latestSongs.length > 0 && (
                <SongCarouselRow
                  title="Sabse Naye Gaane"
                  songs={latestSongs.slice(0, 20)}
                  activeSongId={activeSongId}
                  onPlaySong={onPlaySong}
                />
              )}

              {/* Category filter tabs */}
              <div
                role="tablist"
                aria-label="Filter songs by category"
                className="no-scrollbar mt-12 flex items-center gap-1 overflow-x-auto border-b border-blue-200/10 pb-3"
              >
                {(['All', ...MUSIC_CATEGORIES] as const).map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-blue-500/20 text-white'
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Category shelves */}
              {visibleCategories.map((cat) => (
                <SongCarouselRow
                  key={cat}
                  title={cat}
                  songs={songsByCategory[cat]}
                  activeSongId={activeSongId}
                  onPlaySong={onPlaySong}
                />
              ))}
            </>
          )}
        </>
      )}
    </section>
  );
}
