export type ThemeColorId =
  | 'blue'
  | 'pink'
  | 'golden'
  | 'green'
  | 'purple'
  | 'red'
  | 'orange'
  | 'cyan';

export interface ThemeColorOption {
  id: ThemeColorId;
  label: string;
  swatch: string;
  rgb: string; // primary 500/600 RGB triplet e.g. "59, 130, 246"
  lightRgb: string; // bright 300/400 RGB triplet for text/border glow
  deepHex: string;
  midHex: string;
  brightHex: string;
  borderTint: string;
  ambientTop: string;
  ambientSide: string;
  ambientLower: string;
}

export const THEME_COLORS: ThemeColorOption[] = [
  {
    id: 'blue',
    label: 'Blue',
    swatch: '#3b82f6',
    rgb: '37, 99, 235',
    lightRgb: '147, 197, 253',
    deepHex: '#1e40af',
    midHex: '#1d4ed8',
    brightHex: '#2563eb',
    borderTint: 'rgba(148, 184, 255, 0.16)',
    ambientTop: 'rgba(37, 99, 235, 0.24)',
    ambientSide: 'rgba(56, 189, 248, 0.10)',
    ambientLower: 'rgba(30, 64, 175, 0.12)',
  },
  {
    id: 'pink',
    label: 'Pink',
    swatch: '#ec4899',
    rgb: '236, 72, 153',
    lightRgb: '249, 168, 212',
    deepHex: '#9d174d',
    midHex: '#be185d',
    brightHex: '#db2777',
    borderTint: 'rgba(249, 168, 212, 0.18)',
    ambientTop: 'rgba(236, 72, 153, 0.24)',
    ambientSide: 'rgba(244, 114, 182, 0.10)',
    ambientLower: 'rgba(157, 23, 77, 0.13)',
  },
  {
    id: 'golden',
    label: 'Golden',
    swatch: '#eab308',
    rgb: '217, 159, 16',
    lightRgb: '253, 224, 71',
    deepHex: '#854d0e',
    midHex: '#a16207',
    brightHex: '#ca8a04',
    borderTint: 'rgba(253, 224, 71, 0.18)',
    ambientTop: 'rgba(234, 179, 8, 0.22)',
    ambientSide: 'rgba(251, 191, 36, 0.10)',
    ambientLower: 'rgba(133, 77, 14, 0.13)',
  },
  {
    id: 'green',
    label: 'Green',
    swatch: '#22c55e',
    rgb: '22, 163, 74',
    lightRgb: '134, 239, 172',
    deepHex: '#166534',
    midHex: '#15803d',
    brightHex: '#16a34a',
    borderTint: 'rgba(134, 239, 172, 0.17)',
    ambientTop: 'rgba(34, 197, 94, 0.22)',
    ambientSide: 'rgba(74, 222, 128, 0.09)',
    ambientLower: 'rgba(22, 101, 52, 0.13)',
  },
  {
    id: 'purple',
    label: 'Purple',
    swatch: '#a855f7',
    rgb: '147, 51, 234',
    lightRgb: '216, 180, 254',
    deepHex: '#6b21a8',
    midHex: '#7e22ce',
    brightHex: '#9333ea',
    borderTint: 'rgba(216, 180, 254, 0.18)',
    ambientTop: 'rgba(168, 85, 247, 0.24)',
    ambientSide: 'rgba(192, 132, 252, 0.10)',
    ambientLower: 'rgba(107, 33, 168, 0.14)',
  },
  {
    id: 'red',
    label: 'Red',
    swatch: '#ef4444',
    rgb: '220, 38, 38',
    lightRgb: '252, 165, 165',
    deepHex: '#991b1b',
    midHex: '#b91c1c',
    brightHex: '#dc2626',
    borderTint: 'rgba(252, 165, 165, 0.18)',
    ambientTop: 'rgba(239, 68, 68, 0.23)',
    ambientSide: 'rgba(248, 113, 113, 0.10)',
    ambientLower: 'rgba(153, 27, 27, 0.13)',
  },
  {
    id: 'orange',
    label: 'Orange',
    swatch: '#f97316',
    rgb: '234, 88, 12',
    lightRgb: '253, 186, 116',
    deepHex: '#9a3412',
    midHex: '#c2410c',
    brightHex: '#ea580c',
    borderTint: 'rgba(253, 186, 116, 0.18)',
    ambientTop: 'rgba(249, 115, 22, 0.23)',
    ambientSide: 'rgba(251, 146, 60, 0.10)',
    ambientLower: 'rgba(154, 52, 18, 0.13)',
  },
  {
    id: 'cyan',
    label: 'Cyan',
    swatch: '#06b6d4',
    rgb: '8, 145, 178',
    lightRgb: '165, 243, 252',
    deepHex: '#155e75',
    midHex: '#0e7490',
    brightHex: '#0891b2',
    borderTint: 'rgba(165, 243, 252, 0.18)',
    ambientTop: 'rgba(6, 182, 212, 0.23)',
    ambientSide: 'rgba(34, 211, 238, 0.10)',
    ambientLower: 'rgba(21, 94, 117, 0.13)',
  },
];

export const THEME_STORAGE_KEY = 'echoglass_theme_color';

export function getThemeOption(id: string | null | undefined): ThemeColorOption {
  return THEME_COLORS.find((t) => t.id === id) ?? THEME_COLORS[0];
}

export function getSavedThemeColor(): ThemeColorId {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (THEME_COLORS.some((t) => t.id === saved)) {
      return saved as ThemeColorId;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'blue';
}

export function applyThemeColor(id: ThemeColorId, persist = true): void {
  const theme = getThemeOption(id);
  const root = document.documentElement;

  root.setAttribute('data-theme', theme.id);
  root.style.setProperty('--accent-rgb', theme.rgb);
  root.style.setProperty('--accent-light-rgb', theme.lightRgb);
  root.style.setProperty('--accent-deep', theme.deepHex);
  root.style.setProperty('--accent-mid', theme.midHex);
  root.style.setProperty('--accent-bright', theme.brightHex);
  root.style.setProperty('--accent-border', theme.borderTint);
  root.style.setProperty('--ambient-top', theme.ambientTop);
  root.style.setProperty('--ambient-side', theme.ambientSide);
  root.style.setProperty('--ambient-lower', theme.ambientLower);

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch {
      // Ignore storage access errors
    }
  }
}
