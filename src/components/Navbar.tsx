import { Languages, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { getWebsiteLogoUrl } from '../lib/github';
import { AppLink, useRouter } from '../lib/router';

export function Navbar() {
  const { path } = useRouter();
  const { logoCacheBust, lang, toggleLang, t } = useWebsiteSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const navLinks = [
    { href: '/', label: t.navHome },
    { href: '/download', label: t.navDownload },
    { href: '/blog', label: t.navBlog },
    { href: '/contact', label: t.navContact },
  ];

  useEffect(() => {
    setLogoFailed(false);
  }, [logoCacheBust]);

  const isActive = (href: string) => {
    if (href === '/') return path === '/';
    return path === href || path.startsWith(`${href}/`);
  };

  return (
    <header className="glass-header sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <AppLink
          href="/"
          ariaLabel="EchoGlass Music app"
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
        >
          {logoFailed ? (
            'EchoGlass'
          ) : (
            <img
              key={logoCacheBust}
              src={getWebsiteLogoUrl(logoCacheBust)}
              alt="EchoGlass Music app"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-9 w-auto max-w-[140px] rounded-lg object-contain"
            />
          )}
        </AppLink>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <AppLink
                key={link.href}
                href={link.href}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{ background: 'rgb(var(--accent-light-rgb, 96, 165, 250))' }}
                />
              </AppLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language between Hindi and English"
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12] whitespace-nowrap shrink-0"
          >
            <Languages className="h-3.5 w-3.5" style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }} />
            <span>{lang === 'en' ? 'हिंदी / English' : 'English / हिंदी'}</span>
          </button>

          <AppLink
            href="/download"
            className="glass-cta hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            {t.downloadApk}
          </AppLink>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-slate-900/60 text-slate-200 transition-colors hover:bg-slate-800/80 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#04070e]/95 backdrop-blur-2xl md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <AppLink
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    active
                      ? 'bg-white/10 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {link.label}
                </AppLink>
              );
            })}
            <AppLink
              href="/download"
              onClick={() => setMobileOpen(false)}
              className="glass-cta mt-2 flex min-h-[44px] items-center justify-center rounded-lg px-4 text-sm font-semibold text-white"
            >
              {t.downloadApk}
            </AppLink>
          </nav>
        </div>
      )}
    </header>
  );
}
