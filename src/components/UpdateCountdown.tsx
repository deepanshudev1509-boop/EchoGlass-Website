import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

function getRemaining(targetMs: number) {
  const diff = targetMs - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function UpdateCountdown() {
  const { settings, t } = useWebsiteSettings();
  const rawTarget = settings.countdown.targetDate.trim();
  const targetMs = rawTarget ? Date.parse(rawTarget) : NaN;

  const [remaining, setRemaining] = useState(() =>
    Number.isFinite(targetMs) ? getRemaining(targetMs) : null
  );

  useEffect(() => {
    if (!Number.isFinite(targetMs)) {
      setRemaining(null);
      return;
    }

    const update = () => {
      setRemaining(getRemaining(targetMs));
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  // Strictly hide when no date is set or the date has already passed
  if (!remaining) return null;

  const units = [
    { label: t.days, value: remaining.days },
    { label: t.hours, value: remaining.hours },
    { label: t.minutes, value: remaining.minutes },
    { label: t.seconds, value: remaining.seconds },
  ];

  return (
    <section
      aria-label={t.countdownTitle}
      className="py-10"
    >
      <div className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl"
          style={{ background: 'rgba(var(--accent-rgb, 37, 99, 235), 0.25)' }}
        />

        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em]"
              style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
            >
              <Clock className="h-3.5 w-3.5" />
              {t.countdownTitle}
            </p>
            {settings.countdown.label.trim() && (
              <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {settings.countdown.label}
              </h2>
            )}
          </div>

          <div className="grid w-full grid-cols-4 gap-2.5 sm:gap-3 lg:w-auto">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="flex min-w-[66px] flex-col items-center justify-center rounded-2xl border border-white/15 bg-black/50 px-3 py-3 text-center backdrop-blur-md sm:min-w-[82px] sm:py-4"
              >
                <span className="font-display text-2xl font-semibold text-white tabular-nums sm:text-3xl">
                  {String(unit.value).padStart(2, '0')}
                </span>
                <span className="mt-1 text-[11px] font-medium text-slate-400">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
