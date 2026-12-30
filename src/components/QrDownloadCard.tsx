import QRCode from 'qrcode';
import { useEffect, useRef } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { SITE_URL } from '../lib/i18n';

interface QrDownloadCardProps {
  compact?: boolean;
}

export function QrDownloadCard({ compact = false }: QrDownloadCardProps) {
  const { t } = useWebsiteSettings();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    void QRCode.toCanvas(canvas, SITE_URL, {
      width: compact ? 128 : 148,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#020408',
        light: '#ffffff',
      },
    });
  }, [compact]);

  return (
    <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-black/45 p-3.5 text-center backdrop-blur-md">
      <div className="overflow-hidden rounded-xl bg-white p-1.5 shadow-lg">
        <canvas
          ref={canvasRef}
          aria-label={`QR code for ${SITE_URL}`}
          className={compact ? 'block h-[128px] w-[128px]' : 'block h-[148px] w-[148px]'}
        />
      </div>
      <p className="mt-2.5 max-w-[160px] text-xs font-medium leading-snug text-slate-200">
        {t.qrCaption}
      </p>
    </div>
  );
}
