import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MUSIC_CATEGORIES,
  SEARCH_DEBOUNCE_MS,
  SEARCH_MIN_LENGTH,
  type MusicCategory,
} from '../config/musicConfig';
import {
  dedupeSongsById,
  fetchCategorySongsFromApi,
  fetchChannelRssSongs,
  fetchSongsList,
  getCachedCategorySongs,
  getCachedChannelSongs,
  getCachedSongsList,
  hasConfiguredYouTubeKeys,
  searchSongs,
  type SongItem,
} from '../lib/songsService';

function readInitialCategoryMap(): Record<MusicCategory, SongItem[]> {
  return {
    Haryanvi: getCachedCategorySongs('Haryanvi'),
    Punjabi: getCachedCategorySongs('Punjabi'),
    Hindi: getCachedCategorySongs('Hindi'),
    Phonk: getCachedCategorySongs('Phonk'),
  };
}

export function useFreshMusic() {
  // Home loads from cache immediately so the screen is never blank
  const [listSongs, setListSongs] = useState<SongItem[]>(() => getCachedSongsList());
  const [channelSongs, setChannelSongs] = useState<SongItem[]>(() => getCachedChannelSongs());
  const [apiCategorySongs, setApiCategorySongs] = useState<Record<MusicCategory, SongItem[]>>(
    () => readInitialCategoryMap()
  );
  const [refreshing, setRefreshing] = useState(false);
  const [quotaReached, setQuotaReached] = useState(false);

  // Search state (debounced 600ms, min 3 chars, 1h cache)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SongItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchQuotaReached, setSearchQuotaReached] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceTimerRef = useRef<number | null>(null);

  const loadAllFeeds = useCallback(async (forceRefresh = false) => {
    setRefreshing(true);
    try {
      const [freshList, freshChannels] = await Promise.all([
        fetchSongsList(),
        fetchChannelRssSongs(forceRefresh),
      ]);

      setListSongs(freshList);
      setChannelSongs(freshChannels);

      if (hasConfiguredYouTubeKeys()) {
        const categoryOutcomes = await Promise.all(
          MUSIC_CATEGORIES.map(async (cat) => ({
            cat,
            res: await fetchCategorySongsFromApi(cat, forceRefresh),
          }))
        );

        let anyQuota = false;
        const nextMap: Record<MusicCategory, SongItem[]> = {
          Haryanvi: [],
          Punjabi: [],
          Hindi: [],
          Phonk: [],
        };
        for (const item of categoryOutcomes) {
          nextMap[item.cat] = item.res.songs;
          if (item.res.quotaReached) anyQuota = true;
        }
        setApiCategorySongs(nextMap);
        setQuotaReached(anyQuota);
      } else {
        setQuotaReached(false);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAllFeeds(false);
  }, [loadAllFeeds]);

  // "Sabse Naye Gaane" = songs.json newest first + channel uploads mixed in, deduped
  const latestSongs = useMemo(
    () => dedupeSongsById([...listSongs, ...channelSongs]),
    [listSongs, channelSongs]
  );

  // Mixed category shelves (songs.json + RSS channel songs + fresh category API songs), deduped
  const songsByCategory = useMemo(() => {
    const map: Record<MusicCategory, SongItem[]> = {
      Haryanvi: [],
      Punjabi: [],
      Hindi: [],
      Phonk: [],
    };
    for (const cat of MUSIC_CATEGORIES) {
      const fromList = listSongs.filter(
        (s) => s.category.toLowerCase() === cat.toLowerCase()
      );
      const fromChannels = channelSongs.filter(
        (s) => s.category.toLowerCase() === cat.toLowerCase()
      );
      const fromApi = apiCategorySongs[cat] ?? [];
      map[cat] = dedupeSongsById([...fromList, ...fromChannels, ...fromApi]);
    }
    return map;
  }, [listSongs, channelSongs, apiCategorySongs]);

  // Local fallback search across cached/loaded songs so search still feels helpful even without API keys or when quota hits
  const localMatches = useCallback(
    (q: string): SongItem[] => {
      const lower = q.trim().toLowerCase();
      if (!lower) return [];
      const pool = dedupeSongsById([
        ...listSongs,
        ...channelSongs,
        ...MUSIC_CATEGORIES.flatMap((c) => apiCategorySongs[c] ?? []),
      ]);
      return pool.filter(
        (s) =>
          s.title.toLowerCase().includes(lower) ||
          s.artist.toLowerCase().includes(lower) ||
          s.category.toLowerCase().includes(lower)
      );
    },
    [listSongs, channelSongs, apiCategorySongs]
  );

  // Debounced search effect (600ms, min 3 characters)
  useEffect(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const trimmed = searchQuery.trim();
    if (trimmed.length < SEARCH_MIN_LENGTH) {
      setSearchResults([]);
      setSearching(false);
      setHasSearched(false);
      setSearchQuotaReached(false);
      return;
    }

    setSearching(true);
    debounceTimerRef.current = window.setTimeout(() => {
      void (async () => {
        try {
          const result = await searchSongs(trimmed);
          const local = localMatches(trimmed);
          setSearchResults(dedupeSongsById([...result.songs, ...local]));
          setSearchQuotaReached(result.quotaReached);
          setHasSearched(true);
        } finally {
          setSearching(false);
        }
      })();
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery, localMatches]);

  const totalSongCount = useMemo(() => {
    const all = dedupeSongsById([
      ...listSongs,
      ...channelSongs,
      ...MUSIC_CATEGORIES.flatMap((c) => apiCategorySongs[c] ?? []),
    ]);
    return all.length;
  }, [listSongs, channelSongs, apiCategorySongs]);

  return {
    latestSongs,
    songsByCategory,
    totalSongCount,
    refreshing,
    quotaReached: quotaReached || searchQuotaReached,
    refreshAll: () => loadAllFeeds(true),
    searchQuery,
    setSearchQuery,
    searchResults,
    searching,
    hasSearched,
  };
}
