import { AlertCircle, CheckCircle2, ImagePlus, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  fetchDeveloperPhotoSha,
  formatBytes,
  getDeveloperPhotoUrl,
  isValidDeveloperPhotoFile,
  prepareDeveloperPhotoBase64,
  uploadDeveloperPhotoToGitHub,
} from '../../lib/github';

interface AdminDeveloperPhotoSectionProps {
  token: string;
  onMissingToken: () => void;
}

const TWO_MB = 2 * 1024 * 1024;

export function AdminDeveloperPhotoSection({
  token,
  onMissingToken,
}: AdminDeveloperPhotoSectionProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [liveCacheBust, setLiveCacheBust] = useState(
    () => Date.now() + Math.floor(Math.random() * 1_000_000_000)
  );
  const [livePhotoFailed, setLivePhotoFailed] = useState(false);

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

    if (!isValidDeveloperPhotoFile(file)) {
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
      setStageLabel(
        selectedFile.size > TWO_MB
          ? 'Shrinking photo under 2 MB...'
          : 'Preparing photo...'
      );
      const prepared = await prepareDeveloperPhotoBase64(selectedFile, TWO_MB);
      setProgress(18);

      setStageLabel('Checking existing developer.jpg...');
      const existingSha = await fetchDeveloperPhotoSha(token);
      setProgress(28);

      setStageLabel(
        existingSha ? 'Replacing developer.jpg...' : 'Uploading developer.jpg...'
      );
      await uploadDeveloperPhotoToGitHub({
        token,
        base64Content: prepared.base64,
        sha: existingSha,
        onProgress: (pct) => {
          setProgress(28 + Math.round(pct * 0.72));
        },
      });

      setProgress(100);
      setStageLabel('');
      setSelectedFile(null);
      setLivePhotoFailed(false);
      setLiveCacheBust(Date.now() + Math.floor(Math.random() * 1_000_000_000));
      setSavedMessage(
        prepared.wasShrunk
          ? `Photo saved (${formatBytes(prepared.compressedBytes)}).`
          : 'Photo saved'
      );
    } catch (err) {
      setStageLabel('');
      setProgress(0);
      setError(
        err instanceof Error ? err.message : 'Failed to upload developer photo.'
      );
    } finally {
      setSaving(false);
    }
  };

  const displayedSrc = previewUrl || getDeveloperPhotoUrl(liveCacheBust);
  const showFallbackD = !previewUrl && livePhotoFailed;

  return (
    <section className="mt-12" aria-labelledby="admin-dev-photo-heading">
      <div className="glass-surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="admin-dev-photo-heading"
              className="font-display text-xl font-semibold text-white sm:text-2xl"
            >
              Developer Photo
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
              Select a photo to display in the Developer section on the home page.
              It saves as <span className="font-mono text-blue-200">developer.jpg</span>{' '}
              in your GitHub repo and automatically shrinks images larger than 2 MB.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
          {/* Round preview */}
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full border border-blue-200/25 bg-[#081222] shadow-[0_0_28px_rgba(59,130,246,0.2)]">
            {showFallbackD ? (
              <div
                role="img"
                aria-label="No developer photo uploaded yet"
                className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-500/35 via-blue-900/55 to-[#050912] font-display text-4xl font-semibold text-blue-100"
              >
                D
              </div>
            ) : (
              <img
                key={displayedSrc}
                src={displayedSrc}
                alt="Developer photo preview"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!previewUrl) setLivePhotoFailed(true);
                }}
                className="h-full w-full object-cover"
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
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-200/20 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImagePlus className="h-4 w-4 text-blue-300" />
                {selectedFile ? 'Change Photo' : 'Select Photo'}
              </button>

              <button
                type="button"
                disabled={!selectedFile || saving}
                onClick={handleSave}
                className="glass-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Upload className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Photo'}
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
                {selectedFile.size > TWO_MB && (
                  <span className="ml-2 text-blue-300">
                    (Will be shrunk under 2 MB before upload)
                  </span>
                )}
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
