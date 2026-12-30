import { Mail } from 'lucide-react';
import { useState } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { getDeveloperPhotoUrl } from '../lib/github';

const DEVELOPER_MAILTO = 'mailto:deepanshudev1509@gmail.com';

export function DeveloperSection() {
  const { t } = useWebsiteSettings();
  const [cacheBust] = useState(
    () => Date.now() + Math.floor(Math.random() * 1_000_000_000)
  );
  const [photoFailed, setPhotoFailed] = useState(false);

  const photoUrl = getDeveloperPhotoUrl(cacheBust);

  return (
    <section
      id="developer"
      aria-labelledby="developer-heading"
      className="mt-20 border-t border-white/10 pt-16 pb-6"
    >
      <div className="glass-surface relative overflow-hidden rounded-3xl p-7 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full blur-3xl"
          style={{ background: 'rgba(var(--accent-rgb, 37, 99, 235), 0.18)' }}
        />

        <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:gap-8 sm:text-left">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-white/25 bg-[#081222] shadow-[0_0_32px_rgba(var(--accent-rgb,59,130,246),0.28)] sm:h-28 sm:w-28">
            {photoFailed ? (
              <div
                role="img"
                aria-label="Deepanshu"
                className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/35 via-blue-900/55 to-[#050912] font-display text-4xl font-semibold text-blue-100 sm:text-5xl"
              >
                D
              </div>
            ) : (
              <img
                src={photoUrl}
                alt="Deepanshu - Creator of EchoGlass"
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
            >
              {t.developerEyebrow}
            </p>
            <h2
              id="developer-heading"
              className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              Deepanshu
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-200 sm:text-base">
              {t.developerRole}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {t.developerLine1}
              <br />
              {t.developerLine2}
            </p>
          </div>

          <div className="shrink-0 pt-1 sm:pt-0">
            <a
              href={DEVELOPER_MAILTO}
              className="glass-cta inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-semibold text-white whitespace-nowrap"
            >
              <Mail className="h-4 w-4" />
              {t.emailMe}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
