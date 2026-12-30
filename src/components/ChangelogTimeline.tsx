import { Download, History } from 'lucide-react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { findApkAsset, formatDate, type GitHubRelease } from '../lib/github';

interface ChangelogTimelineProps {
  releases: GitHubRelease[];
}

export function ChangelogTimeline({ releases }: ChangelogTimelineProps) {
  const { t } = useWebsiteSettings();

  if (releases.length === 0) return null;

  return (
    <section
      id="changelog"
      aria-labelledby="changelog-heading"
      className="border-t border-white/10 py-20"
    >
      <div className="max-w-2xl">
        <h2
          id="changelog-heading"
          className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
        >
          <History
            className="h-6 w-6"
            style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
          />
          {t.changelogTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
          {t.changelogSubtitle}
        </p>
      </div>

      <div className="relative mt-10 pl-7 sm:pl-9">
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-2.5 top-2 w-px sm:left-3"
          style={{
            background:
              'linear-gradient(180deg, rgba(var(--accent-light-rgb, 147, 197, 253), 0.7) 0%, rgba(255,255,255,0.12) 100%)',
          }}
        />

        <div className="space-y-6">
          {releases.map((release, idx) => {
            const apk = findApkAsset(release);
            const isLatest = idx === 0;
            const label = release.name || release.tag_name;
            const notes = release.body?.trim() || t.noNotes;

            return (
              <article
                key={release.id}
                className="glass-surface relative rounded-2xl p-5 sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-6 h-3.5 w-3.5 rounded-full border-2 border-white sm:-left-[30px]"
                  style={{
                    background: isLatest
                      ? 'var(--accent-bright, #2563eb)'
                      : '#0f172a',
                    boxShadow: isLatest
                      ? '0 0 14px rgba(var(--accent-rgb, 37, 99, 235), 0.95)'
                      : 'none',
                  }}
                />

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-lg font-semibold text-white">
                        {label}
                      </h3>
                      {isLatest && (
                        <span
                          className="rounded-full border border-white/25 px-2.5 py-0.5 text-[11px] font-semibold text-white"
                          style={{
                            background: 'rgba(var(--accent-rgb, 37, 99, 235), 0.45)',
                          }}
                        >
                          {t.latestBadge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400 tabular-nums">
                      {formatDate(release.published_at || release.created_at)}
                    </p>
                  </div>

                  {apk?.browser_download_url && (
                    <a
                      href={apk.browser_download_url}
                      download
                      className="glass-cta inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {t.downloadThisVersion}
                    </a>
                  )}
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {notes}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
