import { Palette } from 'lucide-react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { THEME_COLORS } from '../lib/themeColors';

export function ThemeColorBalls() {
  const { themeColor, setThemeColor, t } = useWebsiteSettings();

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
        <Palette className="h-3.5 w-3.5" style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }} />
        {t.themeLabel}
      </span>

      <div
        role="radiogroup"
        aria-label="Website theme color"
        className="flex flex-wrap items-center gap-2.5"
      >
        {THEME_COLORS.map((color) => {
          const active = themeColor === color.id;
          return (
            <button
              key={color.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${color.label} theme`}
              title={color.label}
              onClick={() => setThemeColor(color.id)}
              className={`group relative h-7 w-7 rounded-full transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:h-7 sm:w-7 ${
                active ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#020408]' : 'opacity-85 hover:opacity-100'
              }`}
              style={{
                background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.68) 0%, ${color.swatch} 48%, ${color.deepHex} 100%)`,
                boxShadow: active
                  ? `0 0 18px ${color.swatch}, inset 0 1px 2px rgba(255,255,255,0.5)`
                  : `0 0 10px ${color.swatch}55, inset 0 1px 2px rgba(255,255,255,0.35)`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
