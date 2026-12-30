import { Download, FolderOpen, ShieldCheck } from 'lucide-react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

export function HowToInstallSection() {
  const { t } = useWebsiteSettings();

  const steps = [
    {
      number: '01',
      title: t.installStep1Title,
      desc: t.installStep1Desc,
      icon: Download,
    },
    {
      number: '02',
      title: t.installStep2Title,
      desc: t.installStep2Desc,
      icon: FolderOpen,
    },
    {
      number: '03',
      title: t.installStep3Title,
      desc: t.installStep3Desc,
      icon: ShieldCheck,
    },
  ];

  return (
    <section
      id="how-to-install"
      aria-labelledby="install-heading"
      className="border-t border-white/10 py-20"
    >
      <div className="max-w-2xl">
        <h2
          id="install-heading"
          className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
        >
          {t.installTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
          {t.installSubtitle}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {steps.map(({ number, title, desc, icon: Icon }) => (
          <article
            key={number}
            className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <span
                className="font-display text-4xl font-semibold leading-none tracking-tight tabular-nums sm:text-5xl"
                style={{ color: 'rgba(var(--accent-light-rgb, 147, 197, 253), 0.9)' }}
              >
                {number}
              </span>
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-black/45"
                style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
              >
                <Icon className="h-6 w-6" />
              </div>
            </div>

            <h3 className="font-display mt-6 text-lg font-semibold text-white">
              {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {desc}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-400/20 bg-emerald-950/30 px-4 py-3 text-xs font-medium text-emerald-200 backdrop-blur-md sm:text-sm">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>{t.installNote}</span>
      </div>
    </section>
  );
}
