import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { SITE_URL, WHATSAPP_SHARE_MESSAGE } from '../lib/i18n';

interface ShareButtonsProps {
  compact?: boolean;
}

export function ShareButtons({ compact = false }: ShareButtonsProps) {
  const { t } = useWebsiteSettings();
  const [copied, setCopied] = useState(false);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(WHATSAPP_SHARE_MESSAGE)}`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SITE_URL);
      } else {
        const input = document.createElement('textarea');
        input.value = SITE_URL;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore copy failure silently
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-[#16a34a] font-semibold text-white shadow-[0_0_24px_-6px_rgba(34,197,94,0.65)] transition-all hover:bg-[#15803d] active:scale-[0.985] whitespace-nowrap ${
          compact ? 'min-h-[40px] px-4 py-2 text-xs' : 'min-h-[44px] px-5 py-2.5 text-sm'
        }`}
      >
        <Share2 className="h-4 w-4 shrink-0" />
        {t.shareWhatsApp}
      </a>

      <button
        type="button"
        onClick={() => void handleCopy()}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] font-medium text-slate-100 transition-colors hover:bg-white/[0.11] whitespace-nowrap ${
          compact ? 'min-h-[40px] px-3.5 py-2 text-xs' : 'min-h-[44px] px-4 py-2.5 text-sm'
        }`}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="text-emerald-300">{t.linkCopied}</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 shrink-0" />
            {t.copyLink}
          </>
        )}
      </button>
    </div>
  );
}
