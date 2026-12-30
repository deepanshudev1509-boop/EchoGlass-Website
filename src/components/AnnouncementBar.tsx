import { Megaphone } from 'lucide-react';
import type { AnnouncementSettings } from '../lib/websiteSettings';

interface AnnouncementBarProps {
  announcement: AnnouncementSettings;
}

export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const message = announcement.text.trim();
  if (!announcement.enabled || !message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative z-50 w-full border-b px-4 py-2 text-center text-xs font-medium text-white sm:text-[13px]"
      style={{
        background:
          'linear-gradient(90deg, rgba(var(--accent-rgb, 37, 99, 235), 0.30) 0%, rgba(6, 10, 20, 0.90) 50%, rgba(var(--accent-rgb, 37, 99, 235), 0.30) 100%)',
        borderColor: 'var(--accent-border, rgba(148, 184, 255, 0.16))',
        backdropFilter: 'blur(16px)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2">
        <Megaphone
          className="h-3.5 w-3.5 shrink-0"
          style={{ color: 'rgb(var(--accent-light-rgb, 147, 197, 253))' }}
        />
        <span className="line-clamp-1">{message}</span>
      </div>
    </div>
  );
}
