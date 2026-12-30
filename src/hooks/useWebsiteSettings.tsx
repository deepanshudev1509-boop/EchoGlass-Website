import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  STRINGS,
  getSavedLang,
  saveLang,
  type AppLang,
  type HomeStrings,
} from '../lib/i18n';
import {
  applyThemeColor,
  getSavedThemeColor,
  type ThemeColorId,
} from '../lib/themeColors';
import {
  DEFAULT_WEBSITE_SETTINGS,
  fetchWebsiteSettings,
  type WebsiteSettings,
} from '../lib/websiteSettings';

interface WebsiteSettingsContextValue {
  settings: WebsiteSettings;
  loaded: boolean;
  setLocalSettings: (next: WebsiteSettings) => void;
  reloadSettings: () => Promise<void>;
  themeColor: ThemeColorId;
  setThemeColor: (id: ThemeColorId) => void;
  logoCacheBust: number;
  bumpLogoCacheBust: () => void;
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
  t: HomeStrings;
}

const WebsiteSettingsContext = createContext<WebsiteSettingsContextValue | null>(null);

export function WebsiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [themeColor, setThemeColorState] = useState<ThemeColorId>(() => getSavedThemeColor());
  const [lang, setLangState] = useState<AppLang>(() => getSavedLang());
  const [logoCacheBust, setLogoCacheBust] = useState(
    () => Date.now() + Math.floor(Math.random() * 1_000_000_000)
  );

  // Apply saved visitor theme color immediately
  useEffect(() => {
    applyThemeColor(themeColor, false);
  }, [themeColor]);

  const setThemeColor = useCallback((id: ThemeColorId) => {
    setThemeColorState(id);
    applyThemeColor(id, true);
  }, []);

  const setLang = useCallback((nextLang: AppLang) => {
    setLangState(nextLang);
    saveLang(nextLang);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: AppLang = prev === 'en' ? 'hi' : 'en';
      saveLang(next);
      return next;
    });
  }, []);

  const reloadSettings = useCallback(async () => {
    try {
      const next = await fetchWebsiteSettings();
      setSettings(next);
    } catch {
      setSettings(DEFAULT_WEBSITE_SETTINGS);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void reloadSettings();
  }, [reloadSettings]);

  const setLocalSettings = useCallback((next: WebsiteSettings) => {
    setSettings(next);
  }, []);

  const bumpLogoCacheBust = useCallback(() => {
    setLogoCacheBust(Date.now() + Math.floor(Math.random() * 1_000_000_000));
  }, []);

  return (
    <WebsiteSettingsContext.Provider
      value={{
        settings,
        loaded,
        setLocalSettings,
        reloadSettings,
        themeColor,
        setThemeColor,
        logoCacheBust,
        bumpLogoCacheBust,
        lang,
        setLang,
        toggleLang,
        t: STRINGS[lang],
      }}
    >
      {children}
    </WebsiteSettingsContext.Provider>
  );
}

export function useWebsiteSettings(): WebsiteSettingsContextValue {
  const ctx = useContext(WebsiteSettingsContext);
  if (!ctx) {
    throw new Error('useWebsiteSettings must be used inside WebsiteSettingsProvider');
  }
  return ctx;
}
