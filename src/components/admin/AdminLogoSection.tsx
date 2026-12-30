import { AlertCircle, CheckCircle2, ImagePlus, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useWebsiteSettings } from '../../hooks/useWebsiteSettings';
import {
  fetchWebsiteLogoSha,
  formatBytes,
  getWebsiteLogoUrl,
  isValidLogoFile,
  prepareLogoBase64,
  uploadWebsiteLogoToGitHub,
} from '../../lib/github';

interface AdminLogoSectionProps {
  token: string;
  onMissingToken: () => void;
}

const TWO_MB = 2 * 1024 * 1024;

export function AdminLogoSection({
  token,
  onMissingToken,
}: AdminLogoSectionProps) {
  const { logoCacheBust, bumpLogoCacheBust } = useWebsiteSettings();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [liveLogoFailed, setLiveLogoFailed] = useState(false);

  const [saving, setSaving] = useState(false);
  const [stageLabel, setStageLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    setLiveLogoFailed(false);
  }, [logoCacheBust]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError(null);
    setSavedMessage(null);

    if (!isValidLogoFile(file)) {
      setSelectedFile(null);
      setError('Only image files are allowed (JPG, PNG, WebP, GIF, or AVIF).');
      return;
    }

    setSelectedFile(file);
  };

  const handleSave = async () => {
    if (!selectedFile) return;

    if (!token.trim()) {
      setError('Please enter and save your GitHub token in the panel above first.');
      onMissingToken();
      return;
    }

    setSaving(true);
    setProgress(5);
    setError(null);
    setSavedMessage(null);

    try {
      setStageLabel('Preparing website logo...');
      const prepared = await prepareLogoBase64(selectedFile, TWO_MB);
      setProgress(22);

      setStageLabel('Checking existing logo.png...');
      const existingSha = await fetchWebsiteLogoSha(token);
      setProgress(35);

      setStageLabel(existingSha ? 'Replacing logo.png...' : 'Uploading logo.png...');
      await uploadWebsiteLogoToGitHub({
        token,
        base64Content: prepared.base64,
        sha: existingSha,
        onProgress: (pct) => {
          setProgress(35 + Math.round(pct * 0.65));
        },
      });

      setProgress(100);
      setStageLabel('');
      setSelectedFile(null);
      setLiveLogoFailed(false);
      bumpLogoCacheBust();
      setSavedMessage(
        prepared.wasShrunk
          ? `Logo saved (${formatBytes(prepared.compressedBytes)}).`
          : 'Logo saved'
      );
    } catch (err) {
      setStageLabel('');
      setProgress(0);
      setError(
        err instanceof Error ? err.message : 'Failed to upload website logo.'
      );
    } finally {
      setSaving(false);
    }
  };

  const displayedSrc = previewUrl || getWebsiteLogoUrl(logoCacheBust);
  const showFallback = !previewUrl && liveLogoFailed;

  return (
    <section className="mt-12" aria-labelledby="admin-logo-heading">
      <div className="glass-surface rounded-3xl p-6 sm:p-8">
        <div>
          <h2
            id="admin-logo-heading"
            className="font-display text-xl font-semibold text-white sm:text-2xl"
          >
            Website Logo
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
            Upload a custom website logo for the top header bar. Saved as{' '}
            <span className="font-mono text-white">logo.png</span> in your GitHub
            repo and updated immediately with cache busting.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
          <div className="flex h-20 min-w-[140px] max-w-[200px] items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#050912] px-4">
            {showFallback ? (
              <span className="font-display text-lg font-semibold tracking-tight text-white">
                EchoGlass
              </span>
            ) : (
              <img
                key={displayedSrc}
                src={displayedSrc}
                alt="EchoGlass website logo preview"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!previewUrl) setLiveLogoFailed(true);
                }}
                className="max-h-14 w-auto object-contain"
              />
            )}
          </div>

          <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => inputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.1] disabled:opacity-50"
              >
                <ImagePlus className="h-4 w-4 text-slate-200" />
                {selectedFile ? 'Change Logo' : 'Select Logo'}
              </button>

              <button
                type="button"
                disabled={!selectedFile || saving}
                onClick={() => void handleSave()}
                className="glass-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-45"
              >
                <Upload className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Logo'}
              </button>

              {selectedFile && !saving && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setError(null);
                    setSavedMessage(null);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {selectedFile && (
              <p className="text-xs text-slate-300">
                <span className="font-medium text-white">{selectedFile.name}</span>
                <span className="mx-2 text-slate-500">·</span>
                <span>{formatBytes(selectedFile.size)}</span>
              </p>
            )}

            {saving && (
              <div className="max-w-md space-y-2" aria-live="polite">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{stageLabel || 'Uploading...'}</span>
                  <span className="tabular-nums font-medium text-white">
                    {progress}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-[width] duration-200"
                    style={{
                      width: `${progress}%`,
                      background:
                        'linear-gradient(90deg, var(--accent-bright, #2563eb), rgb(var(--accent-light-rgb, 147, 197, 253)))',
                    }}
                  />
                </div>
              </div>
            )}

            {savedMessage && (
              <p
                role="status"
                className="inline-flex items-center gap-2 text-sm font-medium text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {savedMessage}
              </p>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-950/35 px-4 py-3 text-xs leading-relaxed text-rose-200 whitespace-pre-wrap break-words"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
