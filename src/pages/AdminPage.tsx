import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileUp,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminAppIconSection } from '../components/admin/AdminAppIconSection';
import { AdminDeveloperPhotoSection } from '../components/admin/AdminDeveloperPhotoSection';
import { AdminLogoSection } from '../components/admin/AdminLogoSection';
import { AdminScreenshotsSection } from '../components/admin/AdminScreenshotsSection';
import { AdminWebsiteSettingsSection } from '../components/admin/AdminWebsiteSettingsSection';
import {
  changeAdminPassword,
  isAdminSessionUnlocked,
  setAdminSessionUnlocked,
  verifyAdminPassword,
} from '../lib/adminAuth';
import {
  GITHUB_REPO,
  createGitHubRelease,
  deleteGitHubRelease,
  deleteReleaseAsset,
  fetchAllReleases,
  fetchReleaseByTag,
  findApkAsset,
  formatBytes,
  formatDate,
  getStoredToken,
  isValidApkFile,
  setStoredToken,
  testGitHubToken,
  uploadApkToRelease,
  type GitHubRelease,
  type TokenTestResult,
} from '../lib/github';
import { setPageMeta } from '../lib/router';

export function AdminPage() {
  const [unlocked, setUnlocked] = useState<boolean>(() => isAdminSessionUnlocked());
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [checkingPassword, setCheckingPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // GitHub token (saved only in browser localStorage)
  const [token, setToken] = useState<string>(() => getStoredToken());
  const [tokenDraft, setTokenDraft] = useState<string>(() => getStoredToken());
  const [showToken, setShowToken] = useState(false);
  const [tokenNotice, setTokenNotice] = useState<string | null>(null);
  const [missingTokenWarning, setMissingTokenWarning] = useState(false);
  const [testingToken, setTestingToken] = useState(false);
  const [tokenTestResult, setTokenTestResult] = useState<TokenTestResult | null>(null);
  const [tokenTestError, setTokenTestError] = useState<string | null>(null);
  const tokenSectionRef = useRef<HTMLDivElement | null>(null);

  // APK upload state
  const apkInputRef = useRef<HTMLInputElement | null>(null);
  const [apkDragging, setApkDragging] = useState(false);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [apkError, setApkError] = useState<string | null>(null);
  const [versionName, setVersionName] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishStage, setPublishStage] = useState<string>('');
  const [uploadPercent, setUploadPercent] = useState<number>(0);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  // Previous releases list
  const [releases, setReleases] = useState<GitHubRelease[]>([]);
  const [loadingReleases, setLoadingReleases] = useState(false);
  const [releasesError, setReleasesError] = useState<string | null>(null);

  // Change admin password
  const [showSecurityPanel, setShowSecurityPanel] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwChangeMsg, setPwChangeMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setPageMeta({
      title: 'Admin — EchoGlass',
      description: 'EchoGlass release and screenshot administration.',
      noindex: true,
    });
  }, []);

  const loadReleases = useCallback(async () => {
    setLoadingReleases(true);
    setReleasesError(null);
    try {
      const list = await fetchAllReleases(token);
      setReleases(list);
    } catch (err) {
      setReleasesError(
        err instanceof Error ? err.message : 'Unable to fetch releases.'
      );
    } finally {
      setLoadingReleases(false);
    }
  }, [token]);

  useEffect(() => {
    if (unlocked) {
      void loadReleases();
    }
  }, [unlocked, loadReleases]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setCheckingPassword(true);
    try {
      const valid = await verifyAdminPassword(passwordInput);
      if (!valid) {
        setPasswordError('Wrong password. Please try again.');
        setCheckingPassword(false);
        return;
      }
      setAdminSessionUnlocked(true);
      setUnlocked(true);
      setPasswordInput('');
    } finally {
      setCheckingPassword(false);
    }
  };

  const handleLock = () => {
    setAdminSessionUnlocked(false);
    setUnlocked(false);
  };

  const handleSaveToken = () => {
    const trimmed = tokenDraft.trim();
    setStoredToken(trimmed);
    setToken(trimmed);
    setMissingTokenWarning(false);
    setTokenTestResult(null);
    setTokenTestError(null);
    setTokenNotice(trimmed ? 'GitHub token saved in this browser only.' : 'Token cleared from this browser.');
    setTimeout(() => setTokenNotice(null), 4000);
  };

  const handleTestToken = async () => {
    const candidate = tokenDraft.trim() || token.trim();
    setTokenTestResult(null);
    setTokenTestError(null);
    if (!candidate) {
      setMissingTokenWarning(true);
      setTokenTestError('Paste your token first before testing.');
      return;
    }

    setTestingToken(true);
    try {
      const result = await testGitHubToken(candidate);
      setTokenTestResult(result);
    } catch (err) {
      setTokenTestError(
        err instanceof Error
          ? err.message
          : `Request failed: ${String(err)}`
      );
    } finally {
      setTestingToken(false);
    }
  };

  const notifyMissingToken = () => {
    setMissingTokenWarning(true);
    tokenSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const selectApk = (file: File | null | undefined) => {
    setApkError(null);
    setPublishSuccess(null);
    setPublishError(null);
    if (!file) return;
    if (!isValidApkFile(file)) {
      setApkFile(null);
      setApkError('Only .apk files can be uploaded. Please select an Android APK.');
      return;
    }
    setApkFile(file);
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setPublishError(null);
    setPublishSuccess(null);
    setApkError(null);

    if (!token.trim()) {
      notifyMissingToken();
      return;
    }

    if (!apkFile) {
      setApkError('Select an .apk file first.');
      return;
    }

    if (!isValidApkFile(apkFile)) {
      setApkError('Only .apk files can be uploaded.');
      return;
    }

    const cleanVersion = versionName.trim();
    if (!cleanVersion) {
      setPublishError('Enter a version name, for example v1.2.');
      return;
    }

    setPublishing(true);
    setUploadPercent(0);
    setPublishStage('Checking existing release...');

    let release: GitHubRelease | null = null;
    let createdNewRelease = false;

    try {
      // If a release with the same tag already exists, reuse it instead of failing.
      const existingRelease = await fetchReleaseByTag({
        token,
        tagName: cleanVersion,
      });

      if (existingRelease) {
        release = existingRelease;
        const oldApks = (existingRelease.assets || []).filter((asset) =>
          asset.name.toLowerCase().endsWith('.apk')
        );
        if (oldApks.length > 0) {
          setPublishStage(`Removing old APK from ${cleanVersion}...`);
          for (const oldApk of oldApks) {
            await deleteReleaseAsset({
              token,
              assetId: oldApk.id,
              assetName: oldApk.name,
            });
          }
        }
      } else {
        setPublishStage('Creating GitHub release...');
        release = await createGitHubRelease({
          token,
          tagName: cleanVersion,
          releaseName: cleanVersion,
          body: releaseNotes.trim() || `EchoGlass ${cleanVersion}`,
        });
        createdNewRelease = true;
      }

      if (!release.upload_url) {
        throw new Error(
          `Release ${release.tag_name} (id ${release.id}) did not return an upload_url.`
        );
      }

      setPublishStage('Uploading EchoGlass.apk...');
      await uploadApkToRelease({
        token,
        uploadUrl: release.upload_url,
        file: apkFile,
        assetName: 'EchoGlass.apk',
        onProgress: (pct) => {
          setUploadPercent(pct);
        },
      });

      setPublishStage('');
      setPublishSuccess(
        createdNewRelease
          ? `Published ${cleanVersion} and attached EchoGlass.apk successfully.`
          : `Updated existing release ${cleanVersion} with new EchoGlass.apk successfully.`
      );
      setApkFile(null);
      setVersionName('');
      setReleaseNotes('');
      await loadReleases();
    } catch (err) {
      let message = err instanceof Error ? err.message : String(err);

      // Roll back the empty release we just created so no empty versions remain.
      if (createdNewRelease && release) {
        setPublishStage('Upload failed — deleting empty release...');
        try {
          await deleteGitHubRelease({
            token,
            releaseId: release.id,
          });
          message = `${message}\n\nEmpty release "${release.tag_name}" (ID ${release.id}) was deleted automatically.`;
        } catch (cleanupErr) {
          const cleanupMsg =
            cleanupErr instanceof Error ? cleanupErr.message : String(cleanupErr);
          message = `${message}\n\nFailed to delete empty release "${release.tag_name}" (ID ${release.id}):\n${cleanupMsg}`;
        }
      }

      setPublishError(message);
      setUploadPercent(0);
      setPublishStage('');
      await loadReleases();
    } finally {
      setPublishing(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwChangeMsg(null);
    if (newPw !== confirmPw) {
      setPwChangeMsg({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    const res = await changeAdminPassword(currentPw, newPw);
    if (!res.ok) {
      setPwChangeMsg({ type: 'err', text: res.error || 'Could not change password.' });
      return;
    }
    setPwChangeMsg({ type: 'ok', text: 'Admin password updated for this browser.' });
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
  };

  // Password gate view
  if (!unlocked) {
    return (
      <main className="mx-auto flex min-h-[72svh] max-w-md items-center px-4 py-12">
        <div className="glass-surface w-full rounded-3xl p-7 sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-300/20 bg-blue-500/15 text-blue-300">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-semibold text-white">
            Admin Access
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Enter your admin password to manage EchoGlass APK releases and screenshots.
          </p>

          <form onSubmit={(e) => void handleUnlock(e)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-200">
                Password
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  className="glass-input h-12 w-full rounded-xl pl-4 pr-12 text-base placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {passwordError && (
              <p role="alert" className="text-sm text-rose-300">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              disabled={checkingPassword}
              className="glass-cta flex min-h-[50px] w-full items-center justify-center rounded-xl text-sm font-semibold text-white disabled:opacity-60"
            >
              {checkingPassword ? 'Checking...' : 'Unlock Admin Panel'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      {/* Top Admin Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
            EchoGlass Admin
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Repository: {GITHUB_REPO}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSecurityPanel((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-blue-200/15 bg-white/[0.04] px-4 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
          >
            <Settings className="h-4 w-4" />
            Password
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-blue-200/15 bg-white/[0.04] px-4 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
          >
            <LogOut className="h-4 w-4" />
            Lock
          </button>
        </div>
      </div>

      {/* Change Admin Password drawer */}
      {showSecurityPanel && (
        <section className="glass-surface-subtle rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            <h2 className="font-display text-lg font-semibold text-white">
              Change Admin Password
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Updates the password hash stored in this browser.
          </p>

          <form
            onSubmit={(e) => void handleChangePassword(e)}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              placeholder="Current password"
              className="glass-input h-11 rounded-xl px-3.5 text-sm placeholder:text-slate-500"
            />
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="glass-input h-11 rounded-xl px-3.5 text-sm placeholder:text-slate-500"
            />
            <input
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              placeholder="Confirm new password"
              className="glass-input h-11 rounded-xl px-3.5 text-sm placeholder:text-slate-500"
            />
            <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500"
              >
                Update password
              </button>
              {pwChangeMsg && (
                <p
                  role="status"
                  className={`text-xs ${
                    pwChangeMsg.type === 'ok' ? 'text-blue-300' : 'text-rose-300'
                  }`}
                >
                  {pwChangeMsg.text}
                </p>
              )}
            </div>
          </form>
        </section>
      )}

      {/* GitHub Token Card */}
      <section
        ref={tokenSectionRef}
        className={`glass-surface rounded-3xl p-5 sm:p-8 ${
          missingTokenWarning ? 'ring-2 ring-amber-400/60' : ''
        }`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-blue-400" />
            <h2 className="font-display text-xl font-semibold text-white">
              GitHub Token
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            {token ? 'Saved in this browser' : 'Not configured yet'}
          </span>
        </div>

        {(missingTokenWarning || !token) && (
          <div className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
            <p className="font-semibold">Paste your token first</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-amber-100/90">
              <li>Open GitHub Settings → Developer settings → Personal access tokens → Tokens (classic).</li>
              <li>Create a new token and check the <strong>repo</strong> permission so it can create releases and upload screenshots.</li>
              <li>Paste the token below and tap Save Token. It stays only inside your browser and is never added to website code.</li>
            </ol>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <input
              type={showToken ? 'text' : 'password'}
              value={tokenDraft}
              onChange={(e) => setTokenDraft(e.target.value)}
              placeholder="ghp_... or github_pat_..."
              autoComplete="off"
              className="glass-input h-12 w-full rounded-xl pl-4 pr-12 text-sm font-mono placeholder:font-sans placeholder:text-slate-500"
            />
            <button
              type="button"
              onClick={() => setShowToken((prev) => !prev)}
              aria-label={showToken ? 'Hide token' : 'Show token'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-white"
            >
              {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveToken}
              className="glass-cta inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl px-6 text-sm font-semibold text-white whitespace-nowrap sm:flex-none"
            >
              Save Token
            </button>
            <button
              type="button"
              onClick={() => void handleTestToken()}
              disabled={testingToken}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200/20 bg-white/[0.04] px-5 text-sm font-medium text-slate-200 hover:bg-white/[0.08] disabled:opacity-60 whitespace-nowrap sm:flex-none"
            >
              {testingToken ? 'Testing...' : 'Test Token'}
            </button>
            {token && (
              <button
                type="button"
                onClick={() => {
                  setTokenDraft('');
                  setStoredToken('');
                  setToken('');
                  setTokenTestResult(null);
                  setTokenTestError(null);
                  setTokenNotice('Token cleared from this browser.');
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-slate-300 hover:bg-white/10"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {tokenNotice && (
          <p role="status" className="mt-3 text-xs text-blue-300">
            {tokenNotice}
          </p>
        )}

        {tokenTestError && (
          <pre
            role="alert"
            className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 font-mono text-xs text-rose-200"
          >
            {tokenTestError}
          </pre>
        )}

        {tokenTestResult && (
          <div
            role="status"
            className={`mt-3 rounded-xl border p-3.5 text-xs ${
              tokenTestResult.ok && tokenTestResult.repoFound && tokenTestResult.canPush
                ? 'border-blue-400/30 bg-blue-500/10 text-blue-100'
                : 'border-rose-400/30 bg-rose-500/10 text-rose-100'
            }`}
          >
            {tokenTestResult.ok ? (
              <div className="space-y-1">
                <p className="font-semibold">
                  HTTP {tokenTestResult.status} — Repository found:{' '}
                  {tokenTestResult.repoFound ? `Yes (${tokenTestResult.fullName})` : 'No'}
                </p>
                <p>
                  Push permission:{' '}
                  <span className="font-semibold">
                    {tokenTestResult.canPush ? 'Yes (can create releases & upload APKs)' : 'No (read-only — token needs repo/Contents write permission)'}
                  </span>
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-semibold">
                  HTTP {tokenTestResult.status} — Repository{' '}
                  {tokenTestResult.repoFound ? 'error' : 'not found or token has no access'}
                </p>
                <pre className="whitespace-pre-wrap break-words font-mono text-[11px] opacity-90">
                  {tokenTestResult.responseBody}
                </pre>
              </div>
            )}
          </div>
        )}
      </section>

      {/* APK Publisher */}
      <section className="glass-surface rounded-3xl p-5 sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-white">
          Publish New APK Release
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Creates a new release on GitHub and uploads your file as EchoGlass.apk.
        </p>

        <form onSubmit={(e) => void handlePublish(e)} className="mt-6 space-y-5">
          {/* APK Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setApkDragging(true);
            }}
            onDragLeave={() => setApkDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setApkDragging(false);
              selectApk(e.dataTransfer.files?.[0]);
            }}
            onClick={() => apkInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                apkInputRef.current?.click();
              }
            }}
            className={`flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-8 text-center transition-colors ${
              apkDragging
                ? 'border-blue-400 bg-blue-500/15'
                : apkFile
                ? 'border-blue-400/60 bg-blue-500/10'
                : 'border-blue-200/25 bg-[#040914]/60 hover:border-blue-300/50 hover:bg-blue-500/5'
            }`}
          >
            <input
              ref={apkInputRef}
              type="file"
              accept=".apk,application/vnd.android.package-archive"
              className="sr-only"
              onChange={(e) => {
                selectApk(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <FileUp className="h-7 w-7 text-blue-400" />
            {apkFile ? (
              <div className="mt-3">
                <p className="text-sm font-semibold text-white break-all">{apkFile.name}</p>
                <p className="mt-1 text-xs text-blue-200 tabular-nums">
                  {formatBytes(apkFile.size)} · Ready to upload as EchoGlass.apk
                </p>
              </div>
            ) : (
              <>
                <p className="mt-3 text-sm font-medium text-white">
                  Tap to choose APK file or drag and drop
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Only .apk files are accepted
                </p>
              </>
            )}
          </div>

          {apkError && (
            <p role="alert" className="text-sm text-rose-300">
              {apkError}
            </p>
          )}

          {/* Version name */}
          <div>
            <label htmlFor="version-name" className="block text-sm font-medium text-slate-200">
              Version name
            </label>
            <input
              id="version-name"
              type="text"
              value={versionName}
              onChange={(e) => setVersionName(e.target.value)}
              placeholder="v1.2"
              className="glass-input mt-2 h-12 w-full rounded-xl px-4 text-base placeholder:text-slate-500"
            />
          </div>

          {/* What's new */}
          <div>
            <label htmlFor="release-notes" className="block text-sm font-medium text-slate-200">
              What&apos;s new in this version
            </label>
            <textarea
              id="release-notes"
              rows={5}
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              placeholder="Added new icon styles, faster radio loading, and bug fixes..."
              className="glass-input mt-2 w-full rounded-xl px-4 py-3 text-base leading-relaxed placeholder:text-slate-500"
            />
          </div>

          {/* Upload progress bar */}
          {(publishing || uploadPercent > 0) && (
            <div className="rounded-2xl border border-blue-200/15 bg-[#040812] p-4">
              <div className="flex items-center justify-between text-sm tabular-nums">
                <span className="text-slate-200">{publishStage || 'Upload complete'}</span>
                <span className="font-semibold text-blue-300">{uploadPercent}%</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-150"
                  style={{ width: `${uploadPercent}%` }}
                />
              </div>
            </div>
          )}

          {publishError && (
            <pre
              role="alert"
              className="whitespace-pre-wrap break-words rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 font-mono text-xs leading-relaxed text-rose-200"
            >
              {publishError}
            </pre>
          )}

          {publishSuccess && (
            <p role="status" className="flex items-center gap-2 text-sm text-blue-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{publishSuccess}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={publishing}
            className="glass-cta flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl px-8 text-base font-semibold text-white disabled:opacity-60"
          >
            <Download className="h-5 w-5" />
            {publishing ? `Publishing (${uploadPercent}%)...` : 'Publish'}
          </button>
        </form>

        {/* List of old versions with download counts */}
        <div className="mt-10 border-t border-blue-200/10 pt-8">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-white">
              Published versions
            </h3>
            <button
              type="button"
              onClick={() => void loadReleases()}
              disabled={loadingReleases}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-blue-200/15 bg-white/[0.04] px-3 text-xs text-slate-200 hover:bg-white/[0.08] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingReleases ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {releasesError && (
            <p role="alert" className="mt-3 text-sm text-rose-300">
              {releasesError}
            </p>
          )}

          {loadingReleases ? (
            <div className="mt-4 space-y-2.5">
              {[1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-white/[0.04]" />
              ))}
            </div>
          ) : releases.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">
              No releases published yet. Upload your first EchoGlass APK above.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-blue-200/10">
              {releases.map((release) => {
                const apk = findApkAsset(release);
                const downloads = apk ? apk.download_count : 0;
                return (
                  <div
                    key={release.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold text-white">
                        {release.name || release.tag_name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 tabular-nums">
                        <span>{release.tag_name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(release.published_at || release.created_at)}</span>
                        {apk && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatBytes(apk.size)}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-left sm:text-right tabular-nums">
                        <p className="text-base font-semibold text-blue-300">
                          {downloads.toLocaleString()}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {downloads === 1 ? 'download' : 'downloads'}
                        </p>
                      </div>
                      <a
                        href={release.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${release.tag_name} on GitHub`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/15 bg-white/[0.04] text-slate-200 hover:bg-white/[0.1]"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Website Light & Announcement Bar */}
      <AdminWebsiteSettingsSection token={token} onMissingToken={notifyMissingToken} />

      {/* Website Logo Manager */}
      <AdminLogoSection token={token} onMissingToken={notifyMissingToken} />

      {/* App Icon Manager */}
      <AdminAppIconSection token={token} onMissingToken={notifyMissingToken} />

      {/* Developer Photo Manager */}
      <AdminDeveloperPhotoSection token={token} onMissingToken={notifyMissingToken} />

      {/* Screenshots Manager */}
      <AdminScreenshotsSection token={token} onMissingToken={notifyMissingToken} />
    </main>
  );
}
