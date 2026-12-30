import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

const REQUEST_EMAIL = 'deepanshudev1509@gmail.com';

export function RequestFeatureSection() {
  const { t } = useWebsiteSettings();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanMessage = message.trim();
    if (!cleanMessage) {
      setError(t.requestEmptyError);
      return;
    }

    setError(null);
    const bodyLines = name.trim()
      ? [`Name: ${name.trim()}`, '', cleanMessage]
      : [cleanMessage];

    const mailtoUrl = `mailto:${REQUEST_EMAIL}?subject=${encodeURIComponent(
      'EchoGlass Request'
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoUrl;
  };

  return (
    <section
      id="request"
      aria-labelledby="request-heading"
      className="border-t border-white/10 py-20"
    >
      <div className="glass-surface mx-auto max-w-3xl rounded-3xl p-6 sm:p-9">
        <h2
          id="request-heading"
          className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
        >
          {t.requestTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {t.requestSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="request-name"
              className="block text-xs font-medium text-slate-300"
            >
              {t.requestNameLabel}
            </label>
            <input
              id="request-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.requestNamePlaceholder}
              className="glass-input mt-1.5 w-full rounded-xl px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="request-message"
              className="block text-xs font-medium text-slate-300"
            >
              {t.requestMsgLabel}
            </label>
            <textarea
              id="request-message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.requestMsgPlaceholder}
              className="glass-input mt-1.5 w-full resize-y rounded-xl px-4 py-3 text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="glass-cta inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white"
          >
            <Send className="h-4 w-4" />
            {t.requestButton}
          </button>
        </form>
      </div>
    </section>
  );
}
