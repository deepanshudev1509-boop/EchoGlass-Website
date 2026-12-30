import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useWebsiteSettings } from '../../hooks/useWebsiteSettings';
import { ImageWithFallback } from '../ImageWithFallback';
import {
  compressImageToBase64,
  deleteScreenshotFromGitHub,
  fetchScreenshots,
  formatBytes,
  generateScreenshotFileName,
  isValidImageFile,
  saveWebsiteSettingsToGitHub,
  uploadScreenshotToGitHub,
  type GitHubScreenshot,
} from '../../lib/github';
import { sortScreenshotsByOrder } from '../../lib/websiteSettings';

interface QueuedScreenshot {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'compressing' | 'uploading' | 'done' | 'error';
  progress: number;
  error?: string;
  compressedBytes?: number;
  uploadedName?: string;
}

interface AdminScreenshotsSectionProps {
  token: string;
  onMissingToken: () => void;
}

export function AdminScreenshotsSection({
  token,
  onMissingToken,
}: AdminScreenshotsSectionProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [queue, setQueue] = useState<QueuedScreenshot[]>([]);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [selectionError, setSelectionError] = useState<string | null>(null);

  const { settings, setLocalSettings } = useWebsiteSettings();
  const [existing, setExisting] = useState<GitHubScreenshot[]>([]);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deletingSha, setDeletingSha] = useState<string | null>(null);
  const [confirmDeleteSha, setConfirmDeleteSha] = useState<string | null>(null);
  const [orderDirty, setOrderDirty] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSavedMsg, setOrderSavedMsg] = useState<string | null>(null);

  const loadExisting = useCallback(async () => {
    setLoadingExisting(true);
    setLoadError(null);
    try {
      const items = await fetchScreenshots(token);
      setExisting(sortScreenshotsByOrder(items, settings.screenshotOrder));
      setOrderDirty(false);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load existing screenshots.'
      );
    } finally {
      setLoadingExisting(false);
    }
  }, [token, settings.screenshotOrder]);

  useEffect(() => {
    void loadExisting();
  }, [loadExisting]);

  const moveScreenshot = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= existing.length) return;
    setExisting((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
    setOrderDirty(true);
    setOrderSavedMsg(null);
  };

  const handleSaveOrder = async () => {
    if (!token.trim()) {
      onMissingToken();
      return;
    }
    setSavingOrder(true);
    setLoadError(null);
    setOrderSavedMsg(null);
    const nextOrder = existing.map((s) => s.name);
    const nextSettings = {
      ...settings,
      screenshotOrder: nextOrder,
    };
    try {
      await saveWebsiteSettingsToGitHub({
        token,
        settings: nextSettings,
        commitMessage: 'Reorder app screenshots',
      });
      setLocalSettings(nextSettings);
      setOrderDirty(false);
      setOrderSavedMsg('Order saved');
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Could not save screenshot order.'
      );
    } finally {
      setSavingOrder(false);
    }
  };

  // Revoke object URLs on unmount to avoid leaking memory on mobile devices
  const queueRef = useRef<QueuedScreenshot[]>([]);
  queueRef.current = queue;
  useEffect(() => {
    return () => {
      for (const item of queueRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const addFiles = (fileList: FileList | File[]) => {
    setSelectionError(null);
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const accepted: QueuedScreenshot[] = [];
    const rejectedNames: string[] = [];

    for (const file of files) {
      if (!isValidImageFile(file)) {
        rejectedNames.push(file.name);
        continue;
      }
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        status: 'pending',
        progress: 0,
      });
    }

    if (rejectedNames.length > 0) {
      setSelectionError(
        `Only jpg, png, and webp images are allowed. Skipped: ${rejectedNames.join(', ')}`
      );
    }

    if (accepted.length > 0) {
      setQueue((prev) => [...prev, ...accepted]);
    }
  };

  const removeQueued = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearCompleted = () => {
    setQueue((prev) => {
      for (const item of prev) {
        if (item.status === 'done') URL.revokeObjectURL(item.previewUrl);
      }
      return prev.filter((i) => i.status !== 'done');
    });
  };

  const handleUploadAll = async () => {
    if (!token.trim()) {
      onMissingToken();
      return;
    }

    const pendingItems = queue.filter((i) => i.status === 'pending' || i.status === 'error');
    if (pendingItems.length === 0) return;

    setUploadingBatch(true);
    setSelectionError(null);

    let offset = 0;
    for (const item of pendingItems) {
      offset += 1;
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id ? { ...q, status: 'compressing', progress: 5, error: undefined } : q
        )
      );

      try {
        const compressed = await compressImageToBase64(item.file, 1080, 0.84);
        const fileName = generateScreenshotFileName(compressed.extension, offset);

        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'uploading',
                  progress: 12,
                  compressedBytes: compressed.compressedBytes,
                }
              : q
          )
        );

        await uploadScreenshotToGitHub({
          token,
          fileName,
          base64Content: compressed.base64,
          commitMessage: `Upload app screenshot ${fileName}`,
          onProgress: (pct) => {
            const mapped = Math.min(100, 12 + Math.round(pct * 0.88));
            setQueue((prev) =>
              prev.map((q) => (q.id === item.id ? { ...q, progress: mapped } : q))
            );
          },
        });

        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'done', progress: 100, uploadedName: fileName }
              : q
          )
        );
      } catch (err) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: 'error',
                  error: err instanceof Error ? err.message : 'Upload failed.',
                }
              : q
          )
        );
      }
    }

    setUploadingBatch(false);
    await loadExisting();
  };

  const handleDelete = async (shot: GitHubScreenshot) => {
    if (!token.trim()) {
      onMissingToken();
      return;
    }

    setDeletingSha(shot.sha);
    setLoadError(null);
    try {
      await deleteScreenshotFromGitHub({
        token,
        fileName: shot.name,
        sha: shot.sha,
      });
      setExisting((prev) => prev.filter((item) => item.sha !== shot.sha));
      setConfirmDeleteSha(null);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Could not delete screenshot.'
      );
    } finally {
      setDeletingSha(null);
    }
  };

  const pendingCount = queue.filter(
    (q) => q.status === 'pending' || q.status === 'error'
  ).length;
  const doneCount = queue.filter((q) => q.status === 'done').length;

  return (
    <section className="glass-surface mt-12 rounded-3xl p-5 sm:p-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">
            Screenshots
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Upload jpg, png, or webp images. Large photos are resized to max 1080px
            width before uploading to the screenshots folder.
          </p>
        </div>
        <span className="text-xs text-slate-400 tabular-nums shrink-0">
          {existing.length} live on site
        </span>
      </div>

      {/* Drag & drop / multi-select zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`mt-6 flex min-h-[148px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-8 text-center transition-colors ${
          dragging
            ? 'border-blue-400 bg-blue-500/15'
            : 'border-blue-200/25 bg-[#040914]/60 hover:border-blue-300/50 hover:bg-blue-500/5'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <ImagePlus className="h-7 w-7 text-blue-400" />
        <p className="mt-3 text-sm font-medium text-white">
          Tap to pick screenshots or drag and drop
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Select multiple images at once · JPG, PNG, or WEBP only
        </p>
      </div>

      {selectionError && (
        <p role="alert" className="mt-3 text-sm text-rose-300">
          {selectionError}
        </p>
      )}

      {/* Selected previews before uploading */}
      {queue.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Selected images ({queue.length})
            </h3>
            <div className="flex items-center gap-2">
              {doneCount > 0 && !uploadingBatch && (
                <button
                  type="button"
                  onClick={clearCompleted}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-blue-200/15 bg-white/5 px-3 text-xs font-medium text-slate-300 hover:bg-white/10"
                >
                  Clear uploaded
                </button>
              )}
              {pendingCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleUploadAll()}
                  disabled={uploadingBatch}
                  className="glass-cta inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {uploadingBatch ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {uploadingBatch
                    ? 'Uploading...'
                    : `Upload ${pendingCount} ${pendingCount === 1 ? 'image' : 'images'}`}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {queue.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-blue-200/15 bg-[#040812]"
              >
                <div className="relative aspect-[4/3] w-full bg-black">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-full w-full object-cover"
                  />
                  {item.status === 'pending' || item.status === 'error' ? (
                    <button
                      type="button"
                      onClick={() => removeQueued(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white backdrop-blur-md hover:bg-black"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>

                <div className="p-3">
                  <p className="truncate text-xs font-medium text-slate-200">
                    {item.uploadedName || item.file.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                    {formatBytes(item.file.size)}
                    {item.compressedBytes ? ` -> ${formatBytes(item.compressedBytes)}` : ''}
                  </p>

                  {/* Per-image upload progress */}
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <span
                        className={
                          item.status === 'done'
                            ? 'text-blue-300'
                            : item.status === 'error'
                            ? 'text-rose-300'
                            : 'text-slate-400'
                        }
                      >
                        {item.status === 'pending' && 'Ready'}
                        {item.status === 'compressing' && 'Compressing...'}
                        {item.status === 'uploading' && 'Uploading...'}
                        {item.status === 'done' && (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Uploaded
                          </span>
                        )}
                        {item.status === 'error' && (item.error || 'Failed')}
                      </span>
                      <span className="text-slate-300">{item.progress}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-150 ${
                          item.status === 'error' ? 'bg-rose-400' : 'bg-blue-500'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live screenshots currently on the website */}
      <div className="mt-10 border-t border-blue-200/10 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Screenshots on website
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Use arrows to reorder how they float and scroll on the home page.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {orderSavedMsg && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {orderSavedMsg}
              </span>
            )}
            {orderDirty && (
              <button
                type="button"
                disabled={savingOrder}
                onClick={() => void handleSaveOrder()}
                className="glass-cta inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {savingOrder ? 'Saving...' : 'Save Order'}
              </button>
            )}
          </div>
        </div>

        {loadError && (
          <p role="alert" className="mt-3 text-sm text-rose-300">
            {loadError}
          </p>
        )}

        {loadingExisting ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[9/16] animate-pulse rounded-2xl bg-white/[0.05]" />
            ))}
          </div>
        ) : existing.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No screenshots uploaded yet. Once you upload images above, they will appear
            automatically on the Home page.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {existing.map((shot, idx) => {
              const isConfirming = confirmDeleteSha === shot.sha;
              const isDeleting = deletingSha === shot.sha;

              return (
                <div
                  key={shot.sha}
                  className="overflow-hidden rounded-2xl border border-blue-200/15 bg-[#040812]"
                >
                  <div className="aspect-[9/16] w-full overflow-hidden bg-black">
                    <ImageWithFallback
                      src={shot.download_url}
                      alt={shot.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] text-slate-300">{shot.name}</p>
                      <span className="shrink-0 text-[10px] font-medium text-slate-500 tabular-nums">
                        #{idx + 1}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                      {formatBytes(shot.size)}
                    </p>

                    {existing.length > 1 && (
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0 || savingOrder}
                          onClick={() => moveScreenshot(idx, -1)}
                          aria-label={`Move screenshot ${idx + 1} left`}
                          className="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-200 transition-colors hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === existing.length - 1 || savingOrder}
                          onClick={() => moveScreenshot(idx, 1)}
                          aria-label={`Move screenshot ${idx + 1} right`}
                          className="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-200 transition-colors hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    {isConfirming ? (
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDelete(shot)}
                          disabled={isDeleting}
                          className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-lg bg-rose-600/90 px-2 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-60"
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSha(null)}
                          disabled={isDeleting}
                          className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-white/15 px-2.5 text-xs text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!token.trim()) {
                            onMissingToken();
                            return;
                          }
                          setConfirmDeleteSha(shot.sha);
                        }}
                        className="mt-2 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
