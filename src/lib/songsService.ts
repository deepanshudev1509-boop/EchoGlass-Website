import {
  CATEGORY_CACHE_MS,
  CHANNEL_RSS_CACHE_MS,
  MUSIC_CATEGORIES,
  RSS_CORS_PROXY_PREFIX,
  SEARCH_CACHE_MS,
  SONGS_JSON_URL,
  YOUTUBE_API_KEYS,
  YOUTUBE_CHANNELS,
  buildFreshCategoryQuery,
  type MusicCategory,
} from '../config/musicConfig';

export interface SongItem {
  title: string;
  artist: string;
  youtubeId: string;
  category: MusicCategory | string;
  thumbnail: string;
  addedAt: string;
  source?: 'list' | 'channel' | 'search' | 'category';
}

interface TimedCache<T> {
  timestamp: number;
  data: T;
}

interface ExhaustedKeysRecord {
  date: string;
  keys: string[];
}

const KEYS = {
  SONGS_JSON: 'echoglass_songs_json_v1',
  CHANNEL_RSS: 'echoglass_channel_rss_v1',
  SEARCH_PREFIX: 'echoglass_search_cache_v1_',
  CATEGORY_PREFIX: 'echoglass_category_cache_v1_',
  EXHAUSTED_KEYS: 'echoglass_yt_exhausted_keys_v1',
};

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy errors
  }
}

function normalizeThumbnail(youtubeId: string, thumbnail?: string): string {
  const trimmed = (thumbnail ?? '').trim();
  if (trimmed) return trimmed;
  if (youtubeId) return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
  return '';
}

function normalizeCategory(raw?: string): string {
  const value = (raw ?? '').trim();
  if (!value) return 'Hindi';
  const match = MUSIC_CATEGORIES.find(
    (cat) => cat.toLowerCase() === value.toLowerCase()
  );
  return match ?? value;
}

function sortNewestFirst(songs: SongItem[]): SongItem[] {
  return [...songs].sort((a, b) => {
    const timeA = Date.parse(a.addedAt || '');
    const timeB = Date.parse(b.addedAt || '');
    if (Number.isNaN(timeA) && Number.isNaN(timeB)) return 0;
    if (Number.isNaN(timeA)) return 1;
    if (Number.isNaN(timeB)) return -1;
    return timeB - timeA;
  });
}

export function dedupeSongsById(songs: SongItem[]): SongItem[] {
  const seen = new Set<string>();
  const unique: SongItem[] = [];
  for (const song of songs) {
    const id = song.youtubeId?.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    unique.push(song);
  }
  return unique;
}

function decodeHtmlEntities(input: string): string {
  if (typeof document === 'undefined') return input;
  const textarea = document.createElement('textarea');
  textarea.innerHTML = input;
  return textarea.value;
}

// -----------------------------------------------------------------------------
// 1. LATEST SONGS FROM GITHUB RAW songs.json (No API key, no quota limit)
// -----------------------------------------------------------------------------
export function getCachedSongsList(): SongItem[] {
  const cached = readStorage<TimedCache<SongItem[]>>(KEYS.SONGS_JSON);
  return Array.isArray(cached?.data) ? sortNewestFirst(cached.data) : [];
}

export async function fetchSongsList(): Promise<SongItem[]> {
  try {
    const res = await fetch(`${SONGS_JSON_URL}?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return getCachedSongsList();
    }
    const raw = (await res.json()) as unknown;
    if (!Array.isArray(raw)) {
      return getCachedSongsList();
    }

    const parsed: SongItem[] = raw
      .map((item): SongItem | null => {
        if (!item || typeof item !== 'object') return null;
        const entry = item as Partial<SongItem>;
        const youtubeId = String(entry.youtubeId ?? '').trim();
        const title = String(entry.title ?? '').trim();
        if (!youtubeId || !title) return null;
        return {
          title,
          artist: String(entry.artist ?? '').trim() || 'Unknown Artist',
          youtubeId,
          category: normalizeCategory(entry.category),
          thumbnail: normalizeThumbnail(youtubeId, entry.thumbnail),
          addedAt: String(entry.addedAt ?? '').trim(),
          source: 'list',
        };
      })
      .filter((song): song is SongItem => Boolean(song));

    const sorted = sortNewestFirst(dedupeSongsById(parsed));
    writeStorage<TimedCache<SongItem[]>>(KEYS.SONGS_JSON, {
      timestamp: Date.now(),
      data: sorted,
    });
    return sorted;
  } catch {
    return getCachedSongsList();
  }
}

// -----------------------------------------------------------------------------
// 2. AUTOMATIC CHANNEL UPLOADS VIA YOUTUBE RSS (No API key, 3-hour cache)
// -----------------------------------------------------------------------------
export function getCachedChannelSongs(): SongItem[] {
  const cached = readStorage<TimedCache<SongItem[]>>(KEYS.CHANNEL_RSS);
  return Array.isArray(cached?.data) ? sortNewestFirst(cached.data) : [];
}

export function getActiveChannels() {
  return YOUTUBE_CHANNELS.filter((ch) => {
    const id = ch.channelId.trim();
    return Boolean(id) && id !== 'PASTE_ID_HERE';
  });
}

function parseYouTubeRssXml(
  xmlText: string,
  channelName: string,
  category: MusicCategory
): SongItem[] {
  if (typeof DOMParser === 'undefined') return [];
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) return [];

  const entries = Array.from(doc.getElementsByTagName('entry'));
  const results: SongItem[] = [];

  for (const entry of entries) {
    const videoIdEl =
      entry.getElementsByTagName('yt:videoId')[0] ??
      entry.getElementsByTagNameNS('*', 'videoId')[0];
    const titleEl = entry.getElementsByTagName('title')[0];
    const publishedEl = entry.getElementsByTagName('published')[0];
    const authorNameEl = entry.getElementsByTagName('author')[0]?.getElementsByTagName('name')[0];
    const thumbEl =
      entry.getElementsByTagName('media:thumbnail')[0] ??
      entry.getElementsByTagNameNS('*', 'thumbnail')[0];

    const youtubeId = videoIdEl?.textContent?.trim() ?? '';
    const title = titleEl?.textContent?.trim() ?? '';
    if (!youtubeId || !title) continue;

    const thumbAttr = thumbEl?.getAttribute('url') ?? '';
    const published = publishedEl?.textContent?.trim() ?? '';
    const author = authorNameEl?.textContent?.trim() || channelName;

    results.push({
      title: decodeHtmlEntities(title),
      artist: decodeHtmlEntities(author),
      youtubeId,
      category,
      thumbnail: normalizeThumbnail(youtubeId, thumbAttr),
      addedAt: published,
      source: 'channel',
    });
  }

  return results;
}

async function fetchRssText(rssUrl: string): Promise<string> {
  // Try direct fetch first, then CORS proxy fallback
  try {
    const directRes = await fetch(rssUrl, { cache: 'no-store' });
    if (directRes.ok) {
      const text = await directRes.text();
      if (text.includes('<feed')) return text;
    }
  } catch {
    // Expected in browsers due to CORS; fall through to proxy
  }

  const proxyUrl = `${RSS_CORS_PROXY_PREFIX}${encodeURIComponent(rssUrl)}`;
  const proxyRes = await fetch(proxyUrl, { cache: 'no-store' });
  if (!proxyRes.ok) {
    throw new Error(`RSS proxy failed (${proxyRes.status})`);
  }
  return await proxyRes.text();
}

export async function fetchChannelRssSongs(forceRefresh = false): Promise<SongItem[]> {
  const cached = readStorage<TimedCache<SongItem[]>>(KEYS.CHANNEL_RSS);
  const now = Date.now();

  if (
    !forceRefresh &&
    cached &&
    Array.isArray(cached.data) &&
    now - cached.timestamp < CHANNEL_RSS_CACHE_MS
  ) {
    return sortNewestFirst(cached.data);
  }

  const activeChannels = getActiveChannels();
  if (activeChannels.length === 0) {
    return Array.isArray(cached?.data) ? cached.data : [];
  }

  try {
    const settled = await Promise.allSettled(
      activeChannels.map(async (channel) => {
        const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(
          channel.channelId.trim()
        )}`;
        const xml = await fetchRssText(rssUrl);
        return parseYouTubeRssXml(xml, channel.name, channel.category);
      })
    );

    const collected: SongItem[] = [];
    for (const outcome of settled) {
      if (outcome.status === 'fulfilled') {
        collected.push(...outcome.value);
      }
    }

    if (collected.length === 0 && cached?.data?.length) {
      return sortNewestFirst(cached.data);
    }

    const deduped = sortNewestFirst(dedupeSongsById(collected));
    writeStorage<TimedCache<SongItem[]>>(KEYS.CHANNEL_RSS, {
      timestamp: now,
      data: deduped,
    });
    return deduped;
  } catch {
    return Array.isArray(cached?.data) ? sortNewestFirst(cached.data) : [];
  }
}

// -----------------------------------------------------------------------------
// 3. YOUTUBE API SEARCH WITH FREE KEY ROTATION & DAILY RESET
// -----------------------------------------------------------------------------
function getConfiguredApiKeys(): string[] {
  return YOUTUBE_API_KEYS.map((k) => k.trim()).filter(
    (k) => Boolean(k) && k !== 'PASTE_KEY_HERE'
  );
}

function getExhaustedKeysForToday(): Set<string> {
  const today = getTodayStamp();
  const record = readStorage<ExhaustedKeysRecord>(KEYS.EXHAUSTED_KEYS);
  if (!record || record.date !== today || !Array.isArray(record.keys)) {
    return new Set();
  }
  return new Set(record.keys);
}

function markKeyExhaustedToday(apiKey: string): void {
  const today = getTodayStamp();
  const current = getExhaustedKeysForToday();
  current.add(apiKey);
  writeStorage<ExhaustedKeysRecord>(KEYS.EXHAUSTED_KEYS, {
    date: today,
    keys: Array.from(current),
  });
}

export interface SearchSongsResult {
  songs: SongItem[];
  fromCache: boolean;
  quotaReached: boolean;
  keysConfigured: boolean;
}

function isQuotaError(status: number, bodyText: string): boolean {
  if (status === 403 || status === 429) return true;
  if (bodyText.toLowerCase().includes('quotaexceeded')) return true;
  if (bodyText.toLowerCase().includes('dailylimitexceeded')) return true;
  return false;
}

async function queryYouTubeApiWithRotation(params: {
  query: string;
  cacheKey: string;
  ttlMs: number;
  maxResults?: number;
  categoryHint?: string;
  source: 'search' | 'category';
  forceRefresh?: boolean;
}): Promise<SearchSongsResult> {
  const cached = readStorage<TimedCache<SongItem[]>>(params.cacheKey);
  const now = Date.now();
  const keys = getConfiguredApiKeys();

  // Serve valid cache immediately without burning quota
  if (
    !params.forceRefresh &&
    cached &&
    Array.isArray(cached.data) &&
    now - cached.timestamp < params.ttlMs
  ) {
    return {
      songs: cached.data,
      fromCache: true,
      quotaReached: false,
      keysConfigured: keys.length > 0,
    };
  }

  if (keys.length === 0) {
    return {
      songs: Array.isArray(cached?.data) ? cached.data : [],
      fromCache: true,
      quotaReached: false,
      keysConfigured: false,
    };
  }

  const exhausted = getExhaustedKeysForToday();
  const availableKeys = keys.filter((k) => !exhausted.has(k));

  if (availableKeys.length === 0) {
    return {
      songs: Array.isArray(cached?.data) ? cached.data : [],
      fromCache: true,
      quotaReached: true,
      keysConfigured: true,
    };
  }

  const maxResults = params.maxResults ?? 12;

  for (const apiKey of availableKeys) {
    try {
      const apiUrl =
        `https://www.googleapis.com/youtube/v3/search` +
        `?part=snippet&type=video&videoCategoryId=10&maxResults=${maxResults}` +
        `&order=date&q=${encodeURIComponent(params.query)}` +
        `&key=${encodeURIComponent(apiKey)}`;

      const res = await fetch(apiUrl, { cache: 'no-store' });
      const rawText = await res.text();

      if (!res.ok) {
        if (isQuotaError(res.status, rawText)) {
          markKeyExhaustedToday(apiKey);
          continue; // Rotate to next key once per key
        }
        // Non-quota error: return cache safely without blank screen
        return {
          songs: Array.isArray(cached?.data) ? cached.data : [],
          fromCache: true,
          quotaReached: false,
          keysConfigured: true,
        };
      }

      const json = JSON.parse(rawText) as {
        items?: Array<{
          id?: { videoId?: string };
          snippet?: {
            title?: string;
            channelTitle?: string;
            publishedAt?: string;
            thumbnails?: {
              high?: { url?: string };
              medium?: { url?: string };
              default?: { url?: string };
            };
          };
        }>;
      };

      const songs: SongItem[] = (json.items ?? [])
        .map((item): SongItem | null => {
          const youtubeId = item.id?.videoId?.trim() ?? '';
          const rawTitle = item.snippet?.title?.trim() ?? '';
          if (!youtubeId || !rawTitle) return null;
          const thumb =
            item.snippet?.thumbnails?.high?.url ||
            item.snippet?.thumbnails?.medium?.url ||
            item.snippet?.thumbnails?.default?.url ||
            '';
          return {
            title: decodeHtmlEntities(rawTitle),
            artist: decodeHtmlEntities(item.snippet?.channelTitle?.trim() || 'YouTube'),
            youtubeId,
            category: params.categoryHint ? normalizeCategory(params.categoryHint) : 'Hindi',
            thumbnail: normalizeThumbnail(youtubeId, thumb),
            addedAt: item.snippet?.publishedAt?.trim() ?? '',
            source: params.source,
          };
        })
        .filter((s): s is SongItem => Boolean(s));

      const deduped = dedupeSongsById(songs);
      writeStorage<TimedCache<SongItem[]>>(params.cacheKey, {
        timestamp: now,
        data: deduped,
      });

      return {
        songs: deduped,
        fromCache: false,
        quotaReached: false,
        keysConfigured: true,
      };
    } catch {
      // Network hiccup: fall back gracefully to cache
      return {
        songs: Array.isArray(cached?.data) ? cached.data : [],
        fromCache: true,
        quotaReached: false,
        keysConfigured: true,
      };
    }
  }

  // Every configured key hit quota today
  return {
    songs: Array.isArray(cached?.data) ? cached.data : [],
    fromCache: true,
    quotaReached: true,
    keysConfigured: true,
  };
}

export function getCachedCategorySongs(category: MusicCategory): SongItem[] {
  const key = `${KEYS.CATEGORY_PREFIX}${category.toLowerCase()}`;
  const cached = readStorage<TimedCache<SongItem[]>>(key);
  return Array.isArray(cached?.data) ? cached.data : [];
}

export async function fetchCategorySongsFromApi(
  category: MusicCategory,
  forceRefresh = false
): Promise<SearchSongsResult> {
  const query = buildFreshCategoryQuery(category);
  const cacheKey = `${KEYS.CATEGORY_PREFIX}${category.toLowerCase()}`;
  return queryYouTubeApiWithRotation({
    query,
    cacheKey,
    ttlMs: CATEGORY_CACHE_MS,
    maxResults: 10,
    categoryHint: category,
    source: 'category',
    forceRefresh,
  });
}

export async function searchSongs(query: string): Promise<SearchSongsResult> {
  const normalized = query.trim().toLowerCase();
  const cacheKey = `${KEYS.SEARCH_PREFIX}${normalized}`;
  return queryYouTubeApiWithRotation({
    query: query.trim(),
    cacheKey,
    ttlMs: SEARCH_CACHE_MS,
    maxResults: 12,
    source: 'search',
  });
}

export function hasConfiguredYouTubeKeys(): boolean {
  return getConfiguredApiKeys().length > 0;
}
