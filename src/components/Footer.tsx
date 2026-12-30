import { AppLink } from '../lib/router';
import { ShareButtons } from './ShareButtons';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-white/10 bg-[#020408]/90">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <AppLink
              href="/"
              className="font-display text-lg font-semibold tracking-tight text-white"
            >
              EchoGlass
            </AppLink>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-400">
              Liquid glass music player for Android crafted for Phonk, Haryanvi,
              Hindi, and Punjabi listeners.
            </p>
            <div className="mt-5">
              <ShareButtons compact />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <AppLink href="/" className="transition-colors hover:text-white">
                  Home
                </AppLink>
              </li>
              <li>
                <AppLink href="/download" className="transition-colors hover:text-white">
                  Download
                </AppLink>
              </li>
              <li>
                <AppLink href="/blog" className="transition-colors hover:text-white">
                  Blog
                </AppLink>
              </li>
              <li>
                <AppLink href="/contact" className="transition-colors hover:text-white">
                  Contact
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <AppLink href="/privacy" className="transition-colors hover:text-white">
                  Privacy Policy
                </AppLink>
              </li>
              <li>
                <AppLink href="/terms" className="transition-colors hover:text-white">
                  Terms of Service
                </AppLink>
              </li>
              <li>
                <AppLink href="/dmca" className="transition-colors hover:text-white">
                  DMCA
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200">Manage</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <AppLink
                  href="https://github.com/deepanshudev1509-boop/EchoGlass1"
                  className="transition-colors hover:text-white"
                >
                  GitHub Releases
                </AppLink>
              </li>
              <li>
                <AppLink href="/admin" className="transition-colors hover:text-white">
                  Admin Panel
                </AppLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-blue-200/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} EchoGlass. All rights reserved.</p>
          <p>Repository: deepanshudev1509-boop/EchoGlass1</p>
        </div>
      </div>
    </footer>
  );
}
