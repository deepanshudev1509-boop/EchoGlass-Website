export const WEBSITE_SETTINGS_RAW_URL =
  'https://raw.githubusercontent.com/deepanshudev1509-boop/EchoGlass1/main/website-settings.json';

export type DiscoLightStyleId =
  | 'rotating-beams'
  | 'moving-spotlights'
  | 'falling-stars'
  | 'rising-bubbles'
  | 'neon-waves'
  | 'laser-lines'
  | 'glowing-dots'
  | 'rainbow-sweep'
  | 'pulsing-circles'
  | 'fireflies'
  | 'snow-fall'
  | 'rain-drops'
  | 'confetti'
  | 'equalizer-bars'
  | 'spinning-rings'
  | 'floating-hearts'
  | 'lightning-glow'
  | 'aurora-waves'
  | 'galaxy-stars'
  | 'disco-ball-sparkle';

export type DiscoLightColorId =
  | 'rainbow'
  | 'blue'
  | 'pink'
  | 'golden'
  | 'green'
  | 'purple'
  | 'red'
  | 'white';

export const DISCO_LIGHT_STYLES: Array<{ id: DiscoLightStyleId; label: string }> = [
  { id: 'rotating-beams', label: 'Rotating Beams' },
  { id: 'moving-spotlights', label: 'Moving Spotlights' },
  { id: 'falling-stars', label: 'Falling Stars' },
  { id: 'rising-bubbles', label: 'Rising Bubbles' },
  { id: 'neon-waves', label: 'Neon Waves' },
  { id: 'laser-lines', label: 'Laser Lines' },
  { id: 'glowing-dots', label: 'Glowing Dots' },
  { id: 'rainbow-sweep', label: 'Rainbow Sweep' },
  { id: 'pulsing-circles', label: 'Pulsing Circles' },
  { id: 'fireflies', label: 'Fireflies' },
  { id: 'snow-fall', label: 'Snow Fall' },
  { id: 'rain-drops', label: 'Rain Drops' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'equalizer-bars', label: 'Equalizer Bars' },
  { id: 'spinning-rings', label: 'Spinning Rings' },
  { id: 'floating-hearts', label: 'Floating Hearts' },
  { id: 'lightning-glow', label: 'Lightning Glow' },
  { id: 'aurora-waves', label: 'Aurora Waves' },
  { id: 'galaxy-stars', label: 'Galaxy Stars' },
  { id: 'disco-ball-sparkle', label: 'Disco Ball Sparkle' },
];

export const DISCO_LIGHT_COLORS: Array<{
  id: DiscoLightColorId;
  label: string;
  swatch: string;
  palette: string[];
}> = [
  {
    id: 'rainbow',
    label: 'Rainbow',
    swatch:
      'conic-gradient(#ef4444, #f97316, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)',
    palette: [
      '239,68,68',
      '249,115,22',
      '234,179,8',
      '34,197,94',
      '6,182,212',
      '59,130,246',
      '168,85,247',
      '236,72,153',
    ],
  },
  {
    id: 'blue',
    label: 'Blue',
    swatch: '#3b82f6',
    palette: ['59,130,246', '37,99,235', '96,165,250', '56,189,248'],
  },
  {
    id: 'pink',
    label: 'Pink',
    swatch: '#ec4899',
    palette: ['236,72,153', '244,114,182', '219,39,119', '249,168,212'],
  },
  {
    id: 'golden',
    label: 'Golden',
    swatch: '#eab308',
    palette: ['234,179,8', '250,204,21', '245,158,11', '253,224,71'],
  },
  {
    id: 'green',
    label: 'Green',
    swatch: '#22c55e',
    palette: ['34,197,94', '74,222,128', '16,185,129', '134,239,172'],
  },
  {
    id: 'purple',
    label: 'Purple',
    swatch: '#a855f7',
    palette: ['168,85,247', '192,132,252', '139,92,246', '216,180,254'],
  },
  {
    id: 'red',
    label: 'Red',
    swatch: '#ef4444',
    palette: ['239,68,68', '248,113,113', '220,38,38', '251,146,60'],
  },
  {
    id: 'white',
    label: 'White',
    swatch: '#f8fafc',
    palette: ['248,250,252', '226,232,240', '203,213,225', '255,255,255'],
  },
];

export interface WebsiteLightSettings {
  enabled: boolean;
  style: DiscoLightStyleId;
  color: DiscoLightColorId;
  speed: number; // 0.2 (slow) -> 2.0 (fast)
  brightness: number; // 0.1 -> 1.0
}

export interface AnnouncementSettings {
  enabled: boolean;
  text: string;
}

export interface CountdownSettings {
  targetDate: string; // ISO/datetime-local string; empty hides countdown
  label: string;
}

export interface WebsiteSettings {
  light: WebsiteLightSettings;
  announcement: AnnouncementSettings;
  countdown: CountdownSettings;
  screenshotOrder: string[]; // Ordered list of filenames inside screenshots/
}

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  light: {
    enabled: true,
    style: 'rotating-beams',
    color: 'rainbow',
    speed: 0.7,
    brightness: 0.5,
  },
  announcement: {
    enabled: false,
    text: '',
  },
  countdown: {
    targetDate: '',
    label: '',
  },
  screenshotOrder: [],
};

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function normalizeWebsiteSettings(raw: unknown): WebsiteSettings {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_WEBSITE_SETTINGS;
  }

  const obj = raw as Record<string, unknown>;
  const lightRaw =
    obj.light && typeof obj.light === 'object'
      ? (obj.light as Record<string, unknown>)
      : obj;

  const annRaw =
    obj.announcement && typeof obj.announcement === 'object'
      ? (obj.announcement as Record<string, unknown>)
      : {};

  const cdRaw =
    obj.countdown && typeof obj.countdown === 'object'
      ? (obj.countdown as Record<string, unknown>)
      : {};

  const styleCandidate = String(lightRaw.style ?? '');
  const validStyle = DISCO_LIGHT_STYLES.some((s) => s.id === styleCandidate)
    ? (styleCandidate as DiscoLightStyleId)
    : DEFAULT_WEBSITE_SETTINGS.light.style;

  const colorCandidate = String(lightRaw.color ?? '');
  const validColor = DISCO_LIGHT_COLORS.some((c) => c.id === colorCandidate)
    ? (colorCandidate as DiscoLightColorId)
    : DEFAULT_WEBSITE_SETTINGS.light.color;

  const enabled =
    typeof lightRaw.enabled === 'boolean'
      ? lightRaw.enabled
      : DEFAULT_WEBSITE_SETTINGS.light.enabled;

  const orderRaw = obj.screenshotOrder;
  const screenshotOrder = Array.isArray(orderRaw)
    ? orderRaw.filter((name): name is string => typeof name === 'string' && name.trim().length > 0)
    : [];

  return {
    light: {
      enabled,
      style: validStyle,
      color: validColor,
      speed: clampNumber(lightRaw.speed, 0.2, 2.0, DEFAULT_WEBSITE_SETTINGS.light.speed),
      brightness: clampNumber(
        lightRaw.brightness,
        0.1,
        1.0,
        DEFAULT_WEBSITE_SETTINGS.light.brightness
      ),
    },
    announcement: {
      enabled: Boolean(annRaw.enabled),
      text: typeof annRaw.text === 'string' ? annRaw.text.slice(0, 220) : '',
    },
    countdown: {
      targetDate: typeof cdRaw.targetDate === 'string' ? cdRaw.targetDate.slice(0, 64) : '',
      label: typeof cdRaw.label === 'string' ? cdRaw.label.slice(0, 140) : '',
    },
    screenshotOrder,
  };
}

export async function fetchWebsiteSettings(): Promise<WebsiteSettings> {
  const url = `${WEBSITE_SETTINGS_RAW_URL}?v=${Date.now()}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    return DEFAULT_WEBSITE_SETTINGS;
  }
  const text = await res.text();
  try {
    return normalizeWebsiteSettings(JSON.parse(text));
  } catch {
    return DEFAULT_WEBSITE_SETTINGS;
  }
}

export function sortScreenshotsByOrder<T extends { name: string }>(
  items: T[],
  order: string[]
): T[] {
  if (!order || order.length === 0) return items;
  const rank = new Map<string, number>();
  order.forEach((name, idx) => rank.set(name, idx));

  return [...items].sort((a, b) => {
    const ra = rank.has(a.name) ? (rank.get(a.name) as number) : Number.MAX_SAFE_INTEGER;
    const rb = rank.has(b.name) ? (rank.get(b.name) as number) : Number.MAX_SAFE_INTEGER;
    if (ra !== rb) return ra - rb;
    return a.name.localeCompare(b.name);
  });
}
