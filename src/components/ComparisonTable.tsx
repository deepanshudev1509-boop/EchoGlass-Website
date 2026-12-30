import { Check, X } from 'lucide-react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

export function ComparisonTable() {
  const { t } = useWebsiteSettings();

  return (
    <section
      id="compare-apps"
      aria-labelledby="compare-apps-heading"
      className="border-t border-white/10 py-20"
    >
      <div className="max-w-2xl">
        <h2
          id="compare-apps-heading"
          className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
        >
          {t.compareTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
          {t.compareSubtitle}
        </p>
      </div>

      <div className="glass-surface mt-8 overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-5 py-4 font-medium text-slate-400 sm:px-6">
                  {t.compareFeatureCol}
                </th>
                <th
                  className="px-5 py-4 text-center font-display text-base font-semibold text-white sm:px-6"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(var(--accent-rgb, 37, 99, 235), 0.34) 0%, rgba(var(--accent-rgb, 37, 99, 235), 0.16) 100%)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.22)',
                  }}
                >
                  {t.compareEchoCol}
                </th>
                <th className="px-5 py-4 text-center font-medium text-slate-300 sm:px-6">
                  {t.compareOthersCol}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {t.compareRows.map((row) => (
                <tr key={row.feature}>
                  <td className="px-5 py-4 font-medium text-slate-200 sm:px-6">
                    {row.feature}
                  </td>
                  <td
                    className="px-5 py-4 text-center font-semibold text-white sm:px-6"
                    style={{
                      background: 'rgba(var(--accent-rgb, 37, 99, 235), 0.14)',
                    }}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      {row.echo}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center text-slate-400 sm:px-6">
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <X className="h-4 w-4 shrink-0 text-rose-400" />
                      {row.others}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
