import { HardDrive, Heart, ShieldCheck, Smartphone } from 'lucide-react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

interface SafeBadgeStripProps {
  apkSizeLabel?: string | null;
}

export function SafeBadgeStrip({ apkSizeLabel }: SafeBadgeStripProps) {
  const { t } = useWebsiteSettings();

  const badges = [
    { icon: ShieldCheck, label: t.badgeNoVirus, accent: 'text-emerald-300' },
    {
      icon: HardDrive,
      label: `${t.badgeOnlyPrefix} ${apkSizeLabel || '13 MB'}`,
      accent: 'text-sky-300',
    },
    { icon: Smartphone, label: t.badgeAndroid, accent: 'text-slate-200' },
    { icon: Heart, label: t.badgeFree, accent: 'text-pink-300' },
  ];

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {badges.map(({ icon: Icon, label, accent }) => (
        <span
          key={label}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-black/45 px-2.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md"
        >
          <Icon className={`h-3.5 w-3.5 shrink-0 ${accent}`} />
          {label}
        </span>
      ))}
    </div>
  );
}
