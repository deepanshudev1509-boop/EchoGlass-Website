import { AlertCircle, CheckCircle2, ImagePlus, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  fetchAppIconSha,
  formatBytes,
  isValidAppIconFile,
  prepareAppIconBase64,
  uploadAppIconToGitHub,
} from '../../lib/github';
import { AppIcon } from '../AppIcon';

interface AdminAppIconSectionProps {
  token: string;
  onMissingToken: () => void;
}

const TWO_MB = 2 * 1024 * 1024;

export function AdminAppIconSection({
  token,
  onMissingToken,
}: AdminAppIconSectionProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [liveCacheBust, setLiveCacheBust] = useState(
    () => Date.now() + Math.floor(Math.random() * 1_000_000_000)
  );

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [stageLabel, setStageLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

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

    if (!isValidAppIconFile(file)) {
      setSelectedFile(null);
      setError('Only image files are allowed (JPG, PNG, WebP, GIF, or AVIF).');
      return;
    }

    setSelectedFile(file);
  };

  const handleClearSelection = () => {
    setSelectedFile(null);
    setError(null);
    setSavedMessage(null);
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
      setStageLabel('Preparing square app icon...');
      const prepared = await prepareAppIconBase64(selectedFile, TWO_MB);
      setProgress(20);

      setStageLabel('Checking existing app-icon.png...');
      const existingSha = await fetchAppIconSha(token);
      setProgress(32);

      setStageLabel(
        existingSha ? 'Replacing app-icon.png...' : 'Uploading app-icon.png...'
      );
      await uploadAppIconToGitHub({
        token,
        base64Content: prepared.base64,
        sha: existingSha,
        onProgress: (pct) => {
          setProgress(32 + Math.round(pct * 0.68));
        },
      });

      setProgress(100);
      setStageLabel('');
      setSelectedFile(null);
      setLiveCacheBust(Date.now() + Math.floor(Math.random() * 1_000_000_000));
      setSavedMessage(
        prepared.wasShrunk
          ? `Icon saved (${prepared.size}×${prepared.size}, ${formatBytes(prepared.compressedBytes)}).`
          : 'Icon saved'
      );
    } catch (err) {
      setStageLabel('');
      setProgress(0);
      setError(
        err instanceof Error ? err.message : 'Failed to upload app icon.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-12" aria-labelledby="admin-app-icon-heading">
      <div className="glass-surface rounded-3xl p-6 sm:p-8">
        <div>
          <h2
            id="admin-app-icon-heading"
            className="font-display text-xl font-semibold text-white sm:text-2xl"
          >
            App Icon
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
            Select an icon from your gallery to show right above the Download APK
            button on the home page. It saves as{' '}
            <span className="font-mono text-blue-200">app-icon.png</span> in your
            GitHub repo and automatically crops to a crisp square.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
          {/* Squircle icon preview */}
          {previewUrl ? (
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.5rem] border border-blue-200/25 bg-[#071122] shadow-[0_14px_34px_rgba(0,0,0,0.6),0_0_24px_rgba(59,130,246,0.28)] sm:h-28 sm:w-28 sm:rounded-[1.75rem]">
              <img
                src={previewUrl}
                alt="Selected EchoGlass app icon preview"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15"
              />
            </div>
          ) : (
            <AppIcon
              cacheBust={liveCacheBust}
              alt="Current EchoGlass app icon"
              className="h-24 w-24 rounded-[1.5rem] sm:h-28 sm:w-28 sm:rounded-[1.75rem]"
            />
          )}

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
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-200/20 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImagePlus className="h-4 w-4 text-blue-300" />
                {selectedFile ? 'Change Icon' : 'Select from Gallery'}
              </button>

              <button
                type="button"
                disabled={!selectedFile || saving}
                onClick={handleSave}
                className="glass-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Upload className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Icon'}
              </button>

              {selectedFile && !saving && (
                <button
                  type="button"
                  onClick={handleClearSelection}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {selectedFile && (
              <div className="text-xs text-slate-300">
                <span className="font-medium text-white">{selectedFile.name}</span>
                <span className="mx-2 text-slate-500">·</span>
                <span>{formatBytes(selectedFile.size)}</span>
                <span className="ml-2 text-blue-300">
                  (Auto-cropped to square before upload)
                </span>
              </div>
            )}

            {saving && (
              <div className="max-w-md space-y-2" aria-live="polite">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{stageLabel || 'Uploading...'}</span>
                  <span className="tabular-nums font-medium text-blue-200">
                    {progress}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-[width] duration-200"
                    style={{ width: `${progress}%` }}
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
