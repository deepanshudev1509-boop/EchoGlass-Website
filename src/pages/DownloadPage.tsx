import { Download, ExternalLink, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { QrDownloadCard } from '../components/QrDownloadCard';
import { ShareButtons } from '../components/ShareButtons';
import { useReleases } from '../hooks/useReleases';
import {
  GITHUB_REPO,
  findApkAsset,
  formatBytes,
  formatDate,
} from '../lib/github';
import { setPageMeta } from '../lib/router';

export function DownloadPage() {
  const { loading, error, latestRelease, latestApk, allReleases, reload } = useReleases();

  useEffect(() => {
    setPageMeta({
      title: 'Download EchoGlass Music APK - Latest Version',
      description:
        'Download the latest EchoGlass Music Android APK directly from GitHub Releases, view release notes, file sizes, and browse previous versions.',
      canonicalPath: '/download',
    });
  }, []);

  const hasApk = Boolean(latestApk?.browser_download_url);
  const olderReleases = latestRelease
    ? allReleases.filter((r) => r.id !== latestRelease.id)
    : allReleases;

  return (
    <main className="mx-auto max-w-5xl px-4 pb-10 pt-12 sm:px-6 lg:px-8 lg:pt-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Download EchoGlass
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-400">
            Every release below is loaded live from{' '}
            <a
              href={`https://github.com/${GITHUB_REPO}/releases`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 underline decoration-blue-400/40 underline-offset-4 transition-colors hover:text-blue-200"
            >
              {GITHUB_REPO}
            </a>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => void reload()}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-blue-200/15 bg-white/[0.04] px-4 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.09] disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Latest release hero card */}
      <section className="glass-surface mt-10 rounded-3xl p-6 sm:p-10">
        {loading ? (
          <div className="space-y-4 py-4">
            <div className="h-5 w-32 animate-pulse rounded bg-white/10" />
            <div className="h-9 w-56 animate-pulse rounded bg-white/10" />
            <div className="h-14 w-48 animate-pulse rounded-xl bg-blue-500/20" />
          </div>
        ) : hasApk && latestRelease && latestApk ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-blue-300">Latest release</p>
              <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
                {latestRelease.name || latestRelease.tag_name}
              </h2>

              <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-300 tabular-nums">
                <span>Tag {latestRelease.tag_name}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>{formatDate(latestRelease.published_at || latestRelease.created_at)}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>{formatBytes(latestApk.size)}</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>{latestApk.download_count.toLocaleString()} downloads</span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={latestApk.browser_download_url}
                  download
                  className="glass-cta inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl px-8 py-3 text-base font-semibold text-white whitespace-nowrap"
                >
                  <Download className="h-5 w-5" />
                  Download APK
                </a>
                <a
                  href={latestRelease.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-blue-200/15 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
                >
                  Release page
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="space-y-5 border-t border-white/10 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div>
                <h3 className="text-sm font-semibold text-white">What&apos;s new</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {latestRelease.body?.trim() || 'Performance refinements and general improvements.'}
                </p>
              </div>
              <ShareButtons compact />
              <div className="flex justify-start">
                <QrDownloadCard compact />
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <p className="text-sm font-medium text-blue-300">Latest release</p>
            <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
              Coming soon
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              {error
                ? 'Could not reach GitHub releases right now. Please try refreshing in a moment.'
                : 'No APK release has been published yet. As soon as a version is uploaded from the admin panel, this button will update automatically.'}
            </p>
            <button
              type="button"
              disabled
              className="mt-6 inline-flex min-h-[50px] cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-blue-200/20 bg-slate-900/80 px-8 py-3 text-sm font-semibold text-slate-300"
            >
              <Download className="h-4 w-4 text-blue-400/70" />
              Coming soon
            </button>
          </div>
        )}
      </section>

      {/* Old versions list */}
      <section className="mt-16">
        <div className="flex items-baseline justify-between gap-4 border-b border-blue-200/10 pb-4">
          <h2 className="font-display text-2xl font-semibold text-white">
            Previous versions
          </h2>
          <span className="text-xs text-slate-400 tabular-nums">
            {allReleases.length} {allReleases.length === 1 ? 'release' : 'releases'} total
          </span>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/[0.04]" />
            ))}
          </div>
        ) : olderReleases.length === 0 ? (
          <p className="mt-6 text-sm text-slate-400">
            {allReleases.length === 1
              ? 'Only the latest release is available right now. Older versions will appear here as new builds are published.'
              : 'No previous releases found on GitHub yet.'}
          </p>
        ) : (
          <div className="divide-y divide-blue-200/10">
            {olderReleases.map((release) => {
              const apk = findApkAsset(release);
              return (
                <article
                  key={release.id}
                  className="flex flex-col justify-between gap-5 py-6 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-semibold text-white">
                      {release.name || release.tag_name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 tabular-nums">
                      <span>{release.tag_name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(release.published_at || release.created_at)}</span>
                      {apk && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{formatBytes(apk.size)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{apk.download_count.toLocaleString()} downloads</span>
                        </>
                      )}
                    </div>
                    {release.body?.trim() && (
                      <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-slate-300">
                        {release.body.trim()}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {apk ? (
                      <a
                        href={apk.browser_download_url}
                        download
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-blue-300/25 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-200 transition-colors hover:bg-blue-500/20 hover:text-white whitespace-nowrap"
                      >
                        <Download className="h-4 w-4" />
                        Download APK
                      </a>
                    ) : (
                      <span className="text-xs text-slate-500">No APK attached</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Install instructions */}
      <section className="mt-16 border-t border-blue-200/10 pt-12">
        <h2 className="font-display text-xl font-semibold text-white">
          How to install on Android
        </h2>
        <ol className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <li>
            <span className="font-mono text-xs text-blue-300 tabular-nums">01</span>
            <p className="mt-2 text-sm font-medium text-white">Download EchoGlass.apk</p>
            <p className="mt-1 text-sm text-slate-400">
              Tap the Download APK button above to save the latest release file.
            </p>
          </li>
          <li>
            <span className="font-mono text-xs text-blue-300 tabular-nums">02</span>
            <p className="mt-2 text-sm font-medium text-white">Allow unknown sources</p>
            <p className="mt-1 text-sm text-slate-400">
              Open the downloaded file and approve installation from your browser or file manager.
            </p>
          </li>
          <li>
            <span className="font-mono text-xs text-blue-300 tabular-nums">03</span>
            <p className="mt-2 text-sm font-medium text-white">Customize &amp; play</p>
            <p className="mt-1 text-sm text-slate-400">
              Launch EchoGlass, choose your icon style or gallery photo, and start listening.
            </p>
          </li>
        </ol>
      </section>
    </main>
  );
}
