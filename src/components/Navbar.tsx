import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppLink, useRouter } from '../lib/router';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/download', label: 'Download' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { path } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return path === '/';
    return path === href || path.startsWith(`${href}/`);
  };

  return (
    <header className="glass-header sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <AppLink
          href="/"
          ariaLabel="EchoGlass Music app"
          className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
        >
          EchoGlass
        </AppLink>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => {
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
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-blue-400 transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </AppLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <AppLink
            href="/download"
            className="glass-cta hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            Download APK
          </AppLink>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/15 bg-slate-900/60 text-slate-200 transition-colors hover:bg-slate-800/80 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-blue-200/10 bg-[#04070e]/95 backdrop-blur-2xl md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <AppLink
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    active
                      ? 'bg-blue-500/15 text-white'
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
              Download APK
            </AppLink>
          </nav>
        </div>
      )}
    </header>
  );
}
