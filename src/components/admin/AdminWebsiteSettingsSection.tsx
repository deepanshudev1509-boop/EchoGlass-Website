import { AlertCircle, CheckCircle2, Clock, Megaphone, Save, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWebsiteSettings } from '../../hooks/useWebsiteSettings';
import { saveWebsiteSettingsToGitHub } from '../../lib/github';
import {
  DISCO_LIGHT_COLORS,
  DISCO_LIGHT_STYLES,
  type DiscoLightColorId,
  type DiscoLightStyleId,
  type WebsiteSettings,
} from '../../lib/websiteSettings';

interface AdminWebsiteSettingsSectionProps {
  token: string;
  onMissingToken: () => void;
}

export function AdminWebsiteSettingsSection({
  token,
  onMissingToken,
}: AdminWebsiteSettingsSectionProps) {
  const { settings, setLocalSettings } = useWebsiteSettings();

  const [lightEnabled, setLightEnabled] = useState(settings.light.enabled);
  const [lightStyle, setLightStyle] = useState<DiscoLightStyleId>(settings.light.style);
  const [lightColor, setLightColor] = useState<DiscoLightColorId>(settings.light.color);
  const [speed, setSpeed] = useState(settings.light.speed);
  const [brightness, setBrightness] = useState(settings.light.brightness);

  const [announcementEnabled, setAnnouncementEnabled] = useState(
    settings.announcement.enabled
  );
  const [announcementText, setAnnouncementText] = useState(settings.announcement.text);

  const [countdownDate, setCountdownDate] = useState(settings.countdown.targetDate);
  const [countdownLabel, setCountdownLabel] = useState(settings.countdown.label);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Sync when remote settings finish loading
  useEffect(() => {
    setLightEnabled(settings.light.enabled);
    setLightStyle(settings.light.style);
    setLightColor(settings.light.color);
    setSpeed(settings.light.speed);
    setBrightness(settings.light.brightness);
    setAnnouncementEnabled(settings.announcement.enabled);
    setAnnouncementText(settings.announcement.text);
    setCountdownDate(settings.countdown.targetDate);
    setCountdownLabel(settings.countdown.label);
  }, [settings]);

  // Live preview locally as admin tweaks sliders/buttons
  const previewSettings = (partial: Partial<WebsiteSettings['light']>) => {
    const next: WebsiteSettings = {
      ...settings,
      light: {
        enabled: partial.enabled ?? lightEnabled,
        style: partial.style ?? lightStyle,
        color: partial.color ?? lightColor,
        speed: partial.speed ?? speed,
        brightness: partial.brightness ?? brightness,
      },
      announcement: {
        enabled: announcementEnabled,
        text: announcementText,
      },
    };
    setLocalSettings(next);
  };

  const handleSave = async () => {
    if (!token.trim()) {
      setError('Please enter and save your GitHub token in the panel above first.');
      onMissingToken();
      return;
    }

    setSaving(true);
    setError(null);
    setSavedMsg(null);

    const payload: WebsiteSettings = {
      light: {
        enabled: lightEnabled,
        style: lightStyle,
        color: lightColor,
        speed: Number(speed.toFixed(2)),
        brightness: Number(brightness.toFixed(2)),
      },
      announcement: {
        enabled: announcementEnabled,
        text: announcementText.trim(),
      },
      countdown: {
        targetDate: countdownDate.trim(),
        label: countdownLabel.trim(),
      },
      screenshotOrder: settings.screenshotOrder,
    };

    try {
      await saveWebsiteSettingsToGitHub({
        token,
        settings: payload,
        commitMessage: 'Update website settings (light, announcement, countdown)',
      });
      setLocalSettings(payload);
      setSavedMsg('Saved to website-settings.json');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to save website-settings.json.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-12 space-y-8" aria-labelledby="admin-light-heading">
      <div className="glass-surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="admin-light-heading"
              className="flex items-center gap-2.5 font-display text-xl font-semibold text-white sm:text-2xl"
            >
              <Sparkles
                className="h-5 w-5"
                style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
              />
              Website Light
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Choose the background disco light effect shown to every visitor. Saved
              in <span className="font-mono text-white">website-settings.json</span>.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={lightEnabled}
            onClick={() => {
              const nextVal = !lightEnabled;
              setLightEnabled(nextVal);
              previewSettings({ enabled: nextVal });
            }}
            className={`inline-flex min-h-[42px] items-center gap-2.5 rounded-full border px-4 text-sm font-semibold transition-colors ${
              lightEnabled
                ? 'border-white/30 bg-white/15 text-white'
                : 'border-white/10 bg-black/40 text-slate-400'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                lightEnabled ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-600'
              }`}
            />
            {lightEnabled ? 'Lights ON' : 'Lights OFF'}
          </button>
        </div>

        {/* 20 Styles Grid */}
        <div className="mt-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Light Style (20 options)
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            {DISCO_LIGHT_STYLES.map((style) => {
              const active = lightStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    setLightStyle(style.id);
                    previewSettings({ style: style.id });
                  }}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all ${
                    active
                      ? 'border-white/50 bg-white/15 text-white shadow-[0_0_18px_rgba(var(--accent-rgb,37,99,235),0.35)]'
                      : 'border-white/10 bg-black/35 text-slate-300 hover:border-white/25 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8 Color Choices */}
        <div className="mt-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Light Color
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {DISCO_LIGHT_COLORS.map((color) => {
              const active = lightColor === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => {
                    setLightColor(color.id);
                    previewSettings({ color: color.id });
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-white/60 bg-white/15 text-white'
                      : 'border-white/10 bg-black/35 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 rounded-full border border-white/30"
                    style={{ background: color.swatch }}
                  />
                  {color.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Speed & Brightness Sliders */}
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="light-speed" className="font-medium text-slate-200">
                Speed (Slow → Fast)
              </label>
              <span className="tabular-nums text-slate-400">
                {Math.round(((speed - 0.2) / 1.8) * 100)}%
              </span>
            </div>
            <input
              id="light-speed"
              type="range"
              min={0.2}
              max={2.0}
              step={0.05}
              value={speed}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSpeed(v);
                previewSettings({ speed: v });
              }}
              className="mt-2 h-2 w-full cursor-pointer accent-blue-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="light-brightness" className="font-medium text-slate-200">
                Brightness
              </label>
              <span className="tabular-nums text-slate-400">
                {Math.round(brightness * 100)}%
              </span>
            </div>
            <input
              id="light-brightness"
              type="range"
              min={0.1}
              max={1.0}
              step={0.05}
              value={brightness}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBrightness(v);
                previewSettings({ brightness: v });
              }}
              className="mt-2 h-2 w-full cursor-pointer accent-blue-500"
            />
          </div>
        </div>

        {/* Announcement Bar Controls */}
        <div className="mt-8 border-t border-white/10 pt-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
              <Megaphone
                className="h-4 w-4"
                style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
              />
              Announcement Bar
            </h3>

            <button
              type="button"
              role="switch"
              aria-checked={announcementEnabled}
              onClick={() => {
                const nextVal = !announcementEnabled;
                setAnnouncementEnabled(nextVal);
                setLocalSettings({
                  ...settings,
                  announcement: { enabled: nextVal, text: announcementText },
                });
              }}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                announcementEnabled
                  ? 'border-white/30 bg-white/15 text-white'
                  : 'border-white/10 bg-black/40 text-slate-400'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  announcementEnabled ? 'bg-emerald-400' : 'bg-slate-600'
                }`}
              />
              {announcementEnabled ? 'Bar ON' : 'Bar OFF'}
            </button>
          </div>

          <input
            type="text"
            maxLength={180}
            value={announcementText}
            onChange={(e) => {
              setAnnouncementText(e.target.value);
              setLocalSettings({
                ...settings,
                announcement: { enabled: announcementEnabled, text: e.target.value },
              });
            }}
            placeholder="Example: New Version v2.0 is live"
            className="glass-input mt-3 w-full rounded-xl px-4 py-3 text-sm"
          />
          <p className="mt-2 text-xs text-slate-400">
            Shown as a thin bar at the very top of the website for every visitor.
          </p>
        </div>

        {/* Next Update Countdown Controls */}
        <div className="mt-8 border-t border-white/10 pt-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
              <Clock
                className="h-4 w-4"
                style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
              />
              Next Update Countdown
            </h3>
            {countdownDate && (
              <button
                type="button"
                onClick={() => {
                  setCountdownDate('');
                  setCountdownLabel('');
                  setLocalSettings({
                    ...settings,
                    countdown: { targetDate: '', label: '' },
                  });
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/15 px-3 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                Clear Countdown
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="countdown-date" className="block text-xs font-medium text-slate-300">
                Update Date & Time
              </label>
              <input
                id="countdown-date"
                type="datetime-local"
                value={countdownDate}
                onChange={(e) => {
                  setCountdownDate(e.target.value);
                  setLocalSettings({
                    ...settings,
                    countdown: { targetDate: e.target.value, label: countdownLabel },
                  });
                }}
                className="glass-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="countdown-label" className="block text-xs font-medium text-slate-300">
                Update Headline
              </label>
              <input
                id="countdown-label"
                type="text"
                maxLength={120}
                value={countdownLabel}
                onChange={(e) => {
                  setCountdownLabel(e.target.value);
                  setLocalSettings({
                    ...settings,
                    countdown: { targetDate: countdownDate, label: e.target.value },
                  });
                }}
                placeholder="Example: v3.0 coming with new themes"
                className="glass-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm"
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Leave empty to hide the countdown. Automatically hides once the date passes.
          </p>
        </div>

        {/* Save button & feedback */}
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="glass-cta inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>

          {savedMsg && (
            <p
              role="status"
              className="inline-flex items-center gap-2 text-sm font-medium text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {savedMsg}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-950/35 px-4 py-3 text-xs leading-relaxed text-rose-200 whitespace-pre-wrap break-words"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </section>
  );
}
