import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ImagePlus,
  Layers,
  Music2,
  Palette,
  Radio,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppIcon } from '../components/AppIcon';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { ChangelogTimeline } from '../components/ChangelogTimeline';
import { ComparisonTable } from '../components/ComparisonTable';
import { DeveloperSection } from '../components/DeveloperSection';
import { HeroPhoneShowcase } from '../components/HeroPhoneShowcase';
import { HowToInstallSection } from '../components/HowToInstallSection';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { Lightbox } from '../components/Lightbox';
import { MusicFeedSection } from '../components/MusicFeedSection';
import { MusicPlayerBar } from '../components/MusicPlayerBar';
import { QrDownloadCard } from '../components/QrDownloadCard';
import { RequestFeatureSection } from '../components/RequestFeatureSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { SafeBadgeStrip } from '../components/SafeBadgeStrip';
import { ShareButtons } from '../components/ShareButtons';
import { ThemeColorBalls } from '../components/ThemeColorBalls';
import { UpdateCountdown } from '../components/UpdateCountdown';
import { useFreshMusic } from '../hooks/useFreshMusic';
import { useReleases, useScreenshots } from '../hooks/useReleases';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { formatBytes, formatDate } from '../lib/github';
import { AppLink, setPageMeta } from '../lib/router';
import type { SongItem } from '../lib/songsService';
import { sortScreenshotsByOrder } from '../lib/websiteSettings';

const HERO_PRISM_SRC = '/src/assets/images/echoglass_hero_prism_1798603404420.jpg';
const ICON_TILES_SRC = '/src/assets/images/echoglass_icon_tiles_1798603405580.jpg';

const SECONDARY_FEATURES = [
  {
    number: '03',
    title: 'Gallery Photo App Icon',
    description:
      'Turn any portrait, car shot, or album cover straight from your phone gallery into the EchoGlass launcher icon.',
    icon: ImagePlus,
  },
  {
    number: '04',
    title: '20 Built-In Icon Styles',
    description:
      'Switch between 20 sculpted icon styles designed to match dark wallpapers, minimal home screens, and OLED themes.',
    icon: Layers,
  },
  {
    number: '05',
    title: 'Live Radio Streams',
    description:
      'Move effortlessly from playlists into curated radio streams when you want non-stop listening without building a queue.',
    icon: Radio,
  },
  {
    number: '06',
    title: 'Full Customization',
    description:
      'Adjust glass opacity, accent glow intensity, playback layout, blur depth, and typography to make the player yours.',
    icon: SlidersHorizontal,
  },
];

export function HomePage() {
  const { loading, latestRelease, latestApk, allReleases, reload: reloadReleases } = useReleases();
  const { screenshots: rawScreenshots, reload: reloadScreenshots } = useScreenshots();
  const { settings, t } = useWebsiteSettings();
  const music = useFreshMusic();
  const [activeSong, setActiveSong] = useState<SongItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const screenshots = useMemo(
    () => sortScreenshotsByOrder(rawScreenshots, settings.screenshotOrder),
    [rawScreenshots, settings.screenshotOrder]
  );

  const totalDownloads = useMemo(() => {
    let total = 0;
    for (const rel of allReleases) {
      for (const asset of rel.assets ?? []) {
        if (Number.isFinite(asset.download_count) && asset.download_count > 0) {
          total += asset.download_count;
        }
      }
    }
    return total;
  }, [allReleases]);

  const downloadCountLabel = useMemo(() => {
    if (totalDownloads <= 0) return null;
    if (totalDownloads >= 100) {
      return `${totalDownloads.toLocaleString()}+ Downloads`;
    }
    return `${totalDownloads.toLocaleString()} ${totalDownloads === 1 ? 'Download' : 'Downloads'}`;
  }, [totalDownloads]);

  // Pull-to-refresh state (mobile touch gesture at top of Home)
  const pullStartY = useRef<number | null>(null);
  const [pullDistance, setPullDistance] = useState(0);
  const PULL_THRESHOLD = 72;

  useEffect(() => {
    setPageMeta({
      title: 'EchoGlass Music - Download APK | Free Music App',
      description:
        'Download EchoGlass Music APK. Listen to Phonk, Haryanvi, Hindi and Punjabi songs with liquid glass look, radio, custom app icons and full customization. Free Android music app.',
      canonicalPath: '/',
    });
  }, []);

  const hasApk = Boolean(latestApk?.browser_download_url);
  const versionLabel = latestRelease?.name || latestRelease?.tag_name || '';

  const scrollScreenshots = (direction: 'prev' | 'next') => {
    if (!stripRef.current) return;
    const distance = Math.min(360, stripRef.current.clientWidth * 0.78);
    stripRef.current.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  const handleRefreshAll = () => {
    void Promise.all([music.refreshAll(), reloadReleases(), reloadScreenshots()]);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 2) {
      pullStartY.current = e.touches[0]?.clientY ?? null;
    } else {
      pullStartY.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (pullStartY.current === null || music.refreshing) return;
    const currentY = e.touches[0]?.clientY ?? 0;
    const delta = currentY - pullStartY.current;
    if (delta > 0 && window.scrollY <= 2) {
      setPullDistance(Math.min(110, delta * 0.55));
    } else if (pullDistance > 0) {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance >= PULL_THRESHOLD && !music.refreshing) {
      handleRefreshAll();
    }
    pullStartY.current = null;
    setPullDistance(0);
  };

  return (
    <main
      className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull-to-refresh visual indicator */}
      {(pullDistance > 12 || music.refreshing) && (
        <div
          aria-live="polite"
          className="flex items-center justify-center overflow-hidden transition-[height] duration-150"
          style={{ height: `${music.refreshing ? 44 : Math.min(52, pullDistance)}px` }}
        >
          <span className="inline-flex items-center gap-2 text-xs font-medium text-blue-300">
            <span
              className={`h-3.5 w-3.5 rounded-full border-2 border-blue-400 border-t-transparent ${
                music.refreshing ? 'animate-spin' : ''
              }`}
            />
            {music.refreshing
              ? 'Refreshing songs...'
              : pullDistance >= PULL_THRESHOLD
              ? 'Release to refresh'
              : 'Pull down to refresh'}
          </span>
        </div>
      )}
      {/* Hero */}
      <section className="grid grid-cols-1 items-center gap-10 pb-20 pt-8 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-14">
        <div className="order-1 flex lg:order-1 lg:col-span-6">
          <HeroPhoneShowcase
            screenshots={screenshots}
            latestReleaseBody={latestRelease?.body}
            versionLabel={versionLabel}
            heroFallbackSrc={HERO_PRISM_SRC}
            onSelectScreenshot={(index) => setLightboxIndex(index)}
          />
        </div>

        <div className="order-2 flex flex-col justify-center lg:order-2 lg:col-span-6">
          <p
            className="text-sm font-medium"
            style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
          >
            {t.eyebrow}
          </p>

          <h1 className="font-display mt-4 text-[clamp(2.4rem,4.6vw,3.9rem)] font-semibold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
            EchoGlass Music
          </h1>

          <p className="mt-4 max-w-xl text-lg font-medium leading-snug text-slate-100">
            {t.tagline}
          </p>

          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-300 sm:text-[17px]">
            {t.description}
          </p>

          <div className="mt-7 flex items-center gap-4">
            <AppIcon
              alt="EchoGlass Music app"
              className="h-16 w-16 rounded-[1.2rem] sm:h-[72px] sm:w-[72px] sm:rounded-[1.35rem]"
            />
            <div className="min-w-0">
              <p className="font-display text-base font-semibold tracking-tight text-white">
                EchoGlass Music
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {hasApk && versionLabel ? `${t.latestPrefix} · ${versionLabel}` : t.officialApp}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            {hasApk && latestApk ? (
              <a
                href={latestApk.browser_download_url}
                download
                className="glass-cta inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl px-8 py-3.5 text-base font-semibold text-white whitespace-nowrap"
              >
                <Download className="h-5 w-5" />
                {t.downloadApk}
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex min-h-[54px] cursor-not-allowed items-center justify-center gap-2.5 rounded-xl border border-white/20 bg-slate-900/80 px-8 py-3.5 text-base font-semibold text-slate-300 whitespace-nowrap"
              >
                <Download className="h-5 w-5 text-slate-400" />
                {loading ? t.checkingRelease : t.comingSoon}
              </button>
            )}

            <AppLink
              href="/download"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
            >
              {t.allVersions}
              <ArrowRight className="h-4 w-4" />
            </AppLink>
          </div>

          <SafeBadgeStrip apkSizeLabel={latestApk ? formatBytes(latestApk.size) : null} />

          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400 tabular-nums">
            {hasApk && latestRelease && latestApk ? (
              <>
                <span className="text-slate-200 font-medium">{versionLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDate(latestRelease.published_at || latestRelease.created_at)}</span>
                <span aria-hidden="true">·</span>
                <span>{formatBytes(latestApk.size)}</span>
                {downloadCountLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-white">{downloadCountLabel}</span>
                  </>
                )}
              </>
            ) : loading ? (
              <span>{t.fetchingRelease}</span>
            ) : (
              <>
                <span>{t.firstReleaseSoon}</span>
                {downloadCountLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-white">{downloadCountLabel}</span>
                  </>
                )}
              </>
            )}
          </div>

          <div className="mt-5">
            <ShareButtons />
          </div>

          <ThemeColorBalls />
        </div>
      </section>

      {/* Next Update Countdown (auto-hides when unset or past) */}
      <UpdateCountdown />

      {/* Sabse Naye Gaane & Fresh Music Feed */}
      <MusicFeedSection
        latestSongs={music.latestSongs}
        songsByCategory={music.songsByCategory}
        totalSongCount={music.totalSongCount}
        refreshing={music.refreshing}
        quotaReached={music.quotaReached}
        onRefresh={handleRefreshAll}
        searchQuery={music.searchQuery}
        onSearchChange={music.setSearchQuery}
        searchResults={music.searchResults}
        searching={music.searching}
        hasSearched={music.hasSearched}
        activeSongId={activeSong?.youtubeId ?? null}
        onPlaySong={setActiveSong}
      />

      {/* Screenshots section — strictly hidden if no screenshots exist in GitHub */}
      {screenshots.length > 0 && (
        <section id="screenshots" className="border-t border-blue-200/10 py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {t.screenshotsTitle}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {t.screenshotsSubtitle}
              </p>
            </div>

            {screenshots.length > 1 && (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollScreenshots('prev')}
                  aria-label="Scroll screenshots left"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/15 bg-slate-950/60 text-slate-200 transition-colors hover:bg-blue-600/20 hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollScreenshots('next')}
                  aria-label="Scroll screenshots right"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/15 bg-slate-950/60 text-slate-200 transition-colors hover:bg-blue-600/20 hover:text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>

          <div
            ref={stripRef}
            className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {screenshots.map((shot, idx) => (
              <button
                key={shot.sha}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Open screenshot ${idx + 1} full screen`}
                className="group relative h-[420px] w-[220px] shrink-0 snap-start overflow-hidden rounded-2xl border border-blue-200/15 bg-[#060b14] text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:h-[480px] sm:w-[250px]"
              >
                <ImageWithFallback
                  src={shot.download_url}
                  alt="EchoGlass Music app"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Features asymmetric bento grid */}
      <section id="features" className="border-t border-blue-200/10 py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
            {t.featuresTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-400">
            {t.featuresSubtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Marquee Feature 01 */}
          <article className="glass-surface flex flex-col justify-between rounded-3xl p-7 lg:col-span-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-blue-300/90 tabular-nums">01</span>
                <Music2 className="h-5 w-5 text-blue-400" aria-hidden="true" />
              </div>
              <h3 className="font-display mt-5 text-2xl font-semibold text-white">
                Phonk, Haryanvi, Hindi &amp; Punjabi
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Dedicated playback collections for bass-heavy drift Phonk,
                high-energy Haryanvi anthems, timeless Hindi melodies, and the
                latest Punjabi drops—organized so your next track is always one tap away.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-blue-200/10 pt-6 sm:grid-cols-4">
              {['Phonk', 'Haryanvi', 'Hindi', 'Punjabi'].map((genre) => (
                <div key={genre}>
                  <p className="font-display text-base font-medium text-white">{genre}</p>
                  <p className="mt-0.5 text-xs text-slate-400">Curated library</p>
                </div>
              ))}
            </div>
          </article>

          {/* Marquee Feature 02 */}
          <article className="glass-surface overflow-hidden rounded-3xl p-2 lg:col-span-5">
            <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-[#040811]">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <ImageWithFallback
                  src={ICON_TILES_SRC}
                  alt="Frosted dark obsidian glass rounded icon tiles with subtle blue backlighting"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#040811] via-[#040811]/20 to-transparent"
                />
              </div>
              <div className="flex flex-1 flex-col justify-end p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-blue-300/90 tabular-nums">02</span>
                  <Palette className="h-5 w-5 text-blue-400" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-3 text-xl font-semibold text-white">
                  Liquid Glass Design
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Pure pitch-black canvas layered with translucent blur cards and
                  restrained cobalt glow that stays calm on OLED screens at night.
                </p>
              </div>
            </div>
          </article>

          {/* Secondary Features 03–06 */}
          {SECONDARY_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.number}
                className="glass-surface-subtle rounded-2xl p-6 lg:col-span-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-blue-300/85 tabular-nums">
                    {feat.number}
                  </span>
                  <Icon className="h-4 w-4 text-blue-400" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-lg font-semibold text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feat.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Comparison Table: EchoGlass vs Big Music Apps */}
      <ComparisonTable />

      {/* How to Install in 3 simple glass steps */}
      <HowToInstallSection />

      {/* Before & After Look Comparison */}
      <BeforeAfterSlider screenshots={screenshots} fallbackSrc={HERO_PRISM_SRC} />

      {/* Changelog Timeline from GitHub Releases */}
      <ChangelogTimeline releases={allReleases} />

      {/* Auto-sliding Listener Reviews */}
      <ReviewsSection />

      {/* Request a Song or Feature */}
      <RequestFeatureSection />

      {/* Bottom download banner with self-generated QR code */}
      <section className="border-t border-white/10 pt-20">
        <div className="glass-surface flex flex-col items-center justify-between gap-8 rounded-3xl p-8 sm:p-10 lg:flex-row">
          <div className="max-w-xl text-center lg:text-left">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {hasApk ? `${t.bottomBannerReady} ${versionLabel}` : t.bottomBannerFallback}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
              {hasApk && latestApk
                ? `Direct APK download (${formatBytes(latestApk.size)}) hosted transparently on GitHub Releases.`
                : 'Releases are published directly through GitHub. Visit the download page to check release history and updates.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {hasApk && latestApk ? (
                <a
                  href={latestApk.browser_download_url}
                  download
                  className="glass-cta inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  {t.downloadApk}
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-[50px] cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/20 bg-slate-900/80 px-7 py-3 text-sm font-semibold text-slate-300 whitespace-nowrap"
                >
                  {t.comingSoon}
                </button>
              )}
              <AppLink
                href="/blog"
                className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.08] hover:text-white whitespace-nowrap"
              >
                {t.readBlog}
              </AppLink>
            </div>
          </div>

          <QrDownloadCard />
        </div>
      </section>

      {/* Developer section above footer */}
      <DeveloperSection />

      {lightboxIndex !== null && (
        <Lightbox
          items={screenshots}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}

      <MusicPlayerBar song={activeSong} onClose={() => setActiveSong(null)} />
    </main>
  );
}
