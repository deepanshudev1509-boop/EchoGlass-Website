// =============================================================================
// ECHOGLASS MUSIC FEED CONFIGURATION
// Paste your YouTube Channel IDs and free YouTube Data API v3 keys below.
// Everything else (songs.json, RSS feeds, caching, key rotation) works automatically.
// =============================================================================

/**
 * 1. Your GitHub raw songs list (no API key, no quota limit).
 * Format: [{ "title": "", "artist": "", "youtubeId": "", "category": "Haryanvi", "thumbnail": "", "addedAt": "2026-12-30" }]
 */
export const SONGS_JSON_URL =
  'https://raw.githubusercontent.com/deepanshudev1509-boop/EchoGlass1/main/songs.json';

/**
 * 2. YouTube channels fetched automatically via RSS (no API key, no quota limit).
 * Replace "PASTE_ID_HERE" with each real YouTube channel ID (starts with "UC...").
 * Channels still set to "PASTE_ID_HERE" are skipped automatically.
 */
export interface MusicChannelConfig {
  name: string;
  channelId: string;
  category: MusicCategory;
}

export type MusicCategory = 'Haryanvi' | 'Punjabi' | 'Hindi' | 'Phonk';

export const YOUTUBE_CHANNELS: MusicChannelConfig[] = [
  { name: 'Desi Records', channelId: 'PASTE_ID_HERE', category: 'Haryanvi' },
  { name: 'Mor Music', channelId: 'PASTE_ID_HERE', category: 'Haryanvi' },
  { name: 'Speed Records', channelId: 'PASTE_ID_HERE', category: 'Punjabi' },
  { name: 'White Hill Music', channelId: 'PASTE_ID_HERE', category: 'Punjabi' },
  { name: 'T-Series', channelId: 'PASTE_ID_HERE', category: 'Hindi' },
  { name: 'Zee Music Company', channelId: 'PASTE_ID_HERE', category: 'Hindi' },
];

/**
 * 3. Free YouTube Data API v3 keys (used ONLY for Search and fresh category search).
 * Paste one or more keys here. On quotaExceeded / HTTP 403, EchoGlass automatically
 * switches to the next key and remembers exhausted keys until the next day.
 *
 * Example:
 * export const YOUTUBE_API_KEYS: string[] = [
 *   'AIzaSy...key1',
 *   'AIzaSy...key2',
 * ];
 */
export const YOUTUBE_API_KEYS: string[] = [];

/**
 * CORS fallback proxy for YouTube RSS feeds when a browser blocks direct XML fetch.
 */
export const RSS_CORS_PROXY_PREFIX = 'https://api.allorigins.win/raw?url=';

/**
 * Categories shown on Home.
 */
export const MUSIC_CATEGORIES: MusicCategory[] = ['Haryanvi', 'Punjabi', 'Hindi', 'Phonk'];

/**
 * Fresh category search queries (always include current year automatically).
 */
export function buildFreshCategoryQuery(category: MusicCategory): string {
  const year = new Date().getFullYear();
  switch (category) {
    case 'Haryanvi':
      return `latest Haryanvi song ${year}`;
    case 'Punjabi':
      return `new Punjabi song ${year}`;
    case 'Hindi':
      return `latest Hindi song ${year}`;
    case 'Phonk':
      return `phonk ${year}`;
  }
}

/**
 * Cache durations & search tuning.
 */
export const CHANNEL_RSS_CACHE_MS = 3 * 60 * 60 * 1000; // 3 hours
export const SEARCH_CACHE_MS = 1 * 60 * 60 * 1000; // 1 hour
export const CATEGORY_CACHE_MS = 6 * 60 * 60 * 1000; // 6 hours
export const SEARCH_DEBOUNCE_MS = 600;
export const SEARCH_MIN_LENGTH = 3;

/**
 * Friendly message shown when daily YouTube search quota is exhausted.
 */
export const QUOTA_REACHED_MESSAGE =
  'Aaj ke naye gaane load ho gaye hain, kal fir naye aayenge';
