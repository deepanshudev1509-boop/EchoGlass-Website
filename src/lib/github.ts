export const GITHUB_OWNER = 'deepanshudev1509-boop';
export const GITHUB_REPO_NAME = 'EchoGlass1';
export const GITHUB_REPO = 'deepanshudev1509-boop/EchoGlass1';
export const GITHUB_API_BASE = 'https://api.github.com/repos/deepanshudev1509-boop/EchoGlass1';
export const GITHUB_UPLOADS_BASE = 'https://uploads.github.com/repos/deepanshudev1509-boop/EchoGlass1';

const TOKEN_STORAGE_KEY = 'echoglass_gh_token';

export interface GitHubAsset {
  id: number;
  name: string;
  size: number;
  download_count: number;
  browser_download_url: string;
  content_type: string;
  created_at: string;
  updated_at: string;
}

export interface GitHubRelease {
  id: number;
  tag_name: string;
  name: string;
  body: string;
  draft: boolean;
  prerelease: boolean;
  created_at: string;
  published_at: string;
  html_url: string;
  upload_url: string;
  assets: GitHubAsset[];
}

export class GitHubApiError extends Error {
  status: number;
  body: string;
  url: string;

  constructor(message: string, status: number, body: string, url: string) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.body = body;
    this.url = url;
  }
}

export interface TokenTestResult {
  ok: boolean;
  status: number;
  repoFound: boolean;
  fullName?: string;
  canPush?: boolean;
  isPrivate?: boolean;
  permissions?: {
    admin?: boolean;
    maintain?: boolean;
    push?: boolean;
    triage?: boolean;
    pull?: boolean;
  };
  responseBody: string;
}

export function buildReleaseUploadUrl(uploadUrl: string, assetName = 'EchoGlass.apk'): string {
  const cleaned = uploadUrl.replace(/\{[^}]*\}$/, '').trim();
  const separator = cleaned.includes('?') ? '&' : '?';
  return `${cleaned}${separator}name=${encodeURIComponent(assetName)}`;
}

function formatHttpError(action: string, status: number, rawBody: string): string {
  const bodyText = rawBody && rawBody.trim() ? rawBody.trim() : '(empty response body)';
  return `${action} — HTTP ${status}\n${bodyText}`;
}

export interface GitHubScreenshot {
  name: string;
  path: string;
  sha: string;
  size: number;
  download_url: string;
  html_url: string;
}

export function getStoredToken(): string {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setStoredToken(token: string): void {
  try {
    const trimmed = token.trim();
    if (trimmed) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function findApkAsset(release: GitHubRelease | null): GitHubAsset | null {
  if (!release || !Array.isArray(release.assets)) return null;
  const apk = release.assets.find((asset) => asset.name.toLowerCase().endsWith('.apk'));
  return apk ?? null;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

export function formatDate(isoDate?: string): string {
  if (!isoDate) return 'Date unavailable';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Date unavailable';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function isValidApkFile(file: File): boolean {
  return file.name.trim().toLowerCase().endsWith('.apk');
}

const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function isValidImageFile(file: File): boolean {
  const lowerName = file.name.trim().toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = !file.type || ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase());
  return hasValidExt && hasValidMime;
}

function authHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

export async function testGitHubToken(token: string): Promise<TokenTestResult> {
  const url = GITHUB_API_BASE;
  const trimmed = token.trim();
  const res = await fetch(url, {
    method: 'GET',
    headers: authHeaders(trimmed),
    cache: 'no-store',
  });

  const rawBody = await res.text();

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      repoFound: res.status !== 404,
      responseBody: rawBody || '(empty response body)',
    };
  }

  let parsed: {
    full_name?: string;
    private?: boolean;
    permissions?: {
      admin?: boolean;
      maintain?: boolean;
      push?: boolean;
      triage?: boolean;
      pull?: boolean;
    };
  } = {};

  try {
    parsed = JSON.parse(rawBody);
  } catch {
    // Leave parsed empty if non-JSON
  }

  return {
    ok: true,
    status: res.status,
    repoFound: Boolean(parsed.full_name),
    fullName: parsed.full_name,
    canPush: Boolean(parsed.permissions?.push),
    isPrivate: Boolean(parsed.private),
    permissions: parsed.permissions,
    responseBody: rawBody,
  };
}

export async function fetchLatestRelease(token?: string): Promise<GitHubRelease | null> {
  const res = await fetch(`${GITHUB_API_BASE}/releases/latest`, {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const rawBody = await res.text().catch(() => '');
    throw new GitHubApiError(
      formatHttpError('Unable to fetch latest release', res.status, rawBody),
      res.status,
      rawBody,
      `${GITHUB_API_BASE}/releases/latest`
    );
  }
  return (await res.json()) as GitHubRelease;
}

export async function fetchAllReleases(token?: string): Promise<GitHubRelease[]> {
  const url = `${GITHUB_API_BASE}/releases`;
  const res = await fetch(url, {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    const rawBody = await res.text().catch(() => '');
    throw new GitHubApiError(
      formatHttpError('Unable to fetch releases', res.status, rawBody),
      res.status,
      rawBody,
      url
    );
  }
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) return [];
  return data.filter((r): r is GitHubRelease => Boolean(r) && !(r as GitHubRelease).draft);
}

export async function fetchReleaseByTag(params: {
  token: string;
  tagName: string;
}): Promise<GitHubRelease | null> {
  const encodedTag = encodeURIComponent(params.tagName.trim());
  const url = `${GITHUB_API_BASE}/releases/tags/${encodedTag}`;
  const res = await fetch(url, {
    headers: authHeaders(params.token),
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  const rawBody = await res.text();
  if (!res.ok) {
    throw new GitHubApiError(
      formatHttpError(`Failed to fetch release for tag ${params.tagName.trim()}`, res.status, rawBody),
      res.status,
      rawBody,
      url
    );
  }
  return JSON.parse(rawBody) as GitHubRelease;
}

export async function deleteReleaseAsset(params: {
  token: string;
  assetId: number;
  assetName?: string;
}): Promise<void> {
  const url = `${GITHUB_API_BASE}/releases/assets/${params.assetId}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: authHeaders(params.token),
  });
  if (!res.ok && res.status !== 404) {
    const rawBody = await res.text().catch(() => '');
    throw new GitHubApiError(
      formatHttpError(
        `Failed to delete existing asset ${params.assetName || params.assetId}`,
        res.status,
        rawBody
      ),
      res.status,
      rawBody,
      url
    );
  }
}

export async function deleteGitHubRelease(params: {
  token: string;
  releaseId: number;
}): Promise<void> {
  const url = `${GITHUB_API_BASE}/releases/${params.releaseId}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: authHeaders(params.token),
  });
  if (!res.ok && res.status !== 404) {
    const rawBody = await res.text().catch(() => '');
    throw new GitHubApiError(
      formatHttpError(`Failed to delete empty release #${params.releaseId}`, res.status, rawBody),
      res.status,
      rawBody,
      url
    );
  }
}

export async function createGitHubRelease(params: {
  token: string;
  tagName: string;
  releaseName: string;
  body: string;
}): Promise<GitHubRelease> {
  const url = `${GITHUB_API_BASE}/releases`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...authHeaders(params.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tag_name: params.tagName.trim(),
      name: params.releaseName.trim(),
      body: params.body.trim(),
      draft: false,
      prerelease: false,
    }),
  });

  const rawBody = await res.text();
  if (!res.ok) {
    throw new GitHubApiError(
      formatHttpError('Failed to create release', res.status, rawBody),
      res.status,
      rawBody,
      url
    );
  }

  return JSON.parse(rawBody) as GitHubRelease;
}

export function uploadApkToRelease(params: {
  token: string;
  uploadUrl: string;
  file: File;
  assetName?: string;
  onProgress?: (percent: number) => void;
}): Promise<GitHubAsset> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const assetName = params.assetName || 'EchoGlass.apk';
    const url = buildReleaseUploadUrl(params.uploadUrl, assetName);

    xhr.open('POST', url, true);
    xhr.setRequestHeader('Authorization', `Bearer ${params.token.trim()}`);
    xhr.setRequestHeader('Content-Type', 'application/vnd.android.package-archive');
    xhr.setRequestHeader('Accept', 'application/vnd.github+json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && params.onProgress) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        params.onProgress(pct);
      }
    };

    xhr.onload = () => {
      const rawBody = xhr.responseText || '';
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const asset = JSON.parse(rawBody) as GitHubAsset;
          params.onProgress?.(100);
          resolve(asset);
        } catch {
          reject(
            new GitHubApiError(
              formatHttpError('APK uploaded, but response could not be parsed', xhr.status, rawBody),
              xhr.status,
              rawBody,
              url
            )
          );
        }
      } else {
        reject(
          new GitHubApiError(
            formatHttpError('APK upload failed', xhr.status, rawBody),
            xhr.status,
            rawBody,
            url
          )
        );
      }
    };

    xhr.onerror = () => {
      const rawBody = xhr.responseText || '';
      const details = [
        `Target URL: ${url}`,
        `HTTP status: ${xhr.status}${xhr.statusText ? ` (${xhr.statusText})` : ''}`,
        `readyState: ${xhr.readyState}`,
        `Response body: ${rawBody.trim() || '(none — browser blocked or dropped the request before reading a response, e.g., CORS restriction on uploads.github.com, invalid/missing header, or network/proxy interruption)'}`,
      ].join('\n');
      reject(
        new GitHubApiError(
          `APK upload request failed — HTTP ${xhr.status}\n${details}`,
          xhr.status,
          rawBody,
          url
        )
      );
    };

    xhr.ontimeout = () => {
      reject(
        new GitHubApiError(
          `APK upload timed out — HTTP ${xhr.status}\nTarget URL: ${url}\nResponse body: ${xhr.responseText || '(none)'}`,
          xhr.status,
          xhr.responseText || '',
          url
        )
      );
    };

    xhr.send(params.file);
  });
}

export async function fetchScreenshots(token?: string): Promise<GitHubScreenshot[]> {
  const res = await fetch(`${GITHUB_API_BASE}/contents/screenshots`, {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`Unable to fetch screenshots (HTTP ${res.status})`);
  }
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) return [];
  return data
    .filter((item): item is GitHubScreenshot & { type?: string } => {
      if (!item || typeof item !== 'object') return false;
      const entry = item as { name?: string; download_url?: string; type?: string };
      if (entry.type && entry.type !== 'file') return false;
      if (!entry.name || !entry.download_url) return false;
      const lower = entry.name.toLowerCase();
      return ALLOWED_IMAGE_EXTS.some((ext) => lower.endsWith(ext));
    })
    .sort((a, b) => b.name.localeCompare(a.name));
}

export interface CompressedImageResult {
  base64: string;
  mimeType: string;
  extension: 'jpg' | 'webp';
  compressedBytes: number;
  width: number;
  height: number;
}

export function compressImageToBase64(
  file: File,
  maxWidth = 1080,
  quality = 0.84
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let targetWidth = img.naturalWidth || img.width;
        let targetHeight = img.naturalHeight || img.height;

        if (targetWidth > maxWidth) {
          const ratio = maxWidth / targetWidth;
          targetWidth = maxWidth;
          targetHeight = Math.round(targetHeight * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Could not initialize image canvas.'));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const isWebp = file.name.toLowerCase().endsWith('.webp');
        const mimeType = isWebp ? 'image/webp' : 'image/jpeg';
        const extension: 'jpg' | 'webp' = isWebp ? 'webp' : 'jpg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const commaIndex = dataUrl.indexOf(',');
        const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
        const compressedBytes = Math.round((base64.length * 3) / 4);

        URL.revokeObjectURL(objectUrl);
        resolve({
          base64,
          mimeType,
          extension,
          compressedBytes,
          width: targetWidth,
          height: targetHeight,
        });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err instanceof Error ? err : new Error('Image compression failed.'));
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read image file: ${file.name}`));
    };

    img.src = objectUrl;
  });
}

export function uploadScreenshotToGitHub(params: {
  token: string;
  fileName: string;
  base64Content: string;
  commitMessage: string;
  onProgress?: (percent: number) => void;
}): Promise<{ content: GitHubScreenshot }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const encodedPath = `screenshots/${encodeURIComponent(params.fileName)}`;
    const url = `${GITHUB_API_BASE}/contents/${encodedPath}`;

    xhr.open('PUT', url, true);
    xhr.setRequestHeader('Authorization', `Bearer ${params.token.trim()}`);
    xhr.setRequestHeader('Accept', 'application/vnd.github+json');
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && params.onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        params.onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as { content: GitHubScreenshot };
          params.onProgress?.(100);
          resolve(data);
        } catch {
          reject(new Error('Screenshot uploaded, but response could not be parsed.'));
        }
      } else {
        let msg = `Screenshot upload failed (HTTP ${xhr.status})`;
        try {
          const err = JSON.parse(xhr.responseText) as { message?: string };
          if (err.message) msg = err.message;
        } catch {
          // Keep default message
        }
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading screenshot.'));
    };

    xhr.send(
      JSON.stringify({
        message: params.commitMessage,
        content: params.base64Content,
      })
    );
  });
}

export async function deleteScreenshotFromGitHub(params: {
  token: string;
  fileName: string;
  sha: string;
}): Promise<void> {
  const encodedPath = `screenshots/${encodeURIComponent(params.fileName)}`;
  const res = await fetch(`${GITHUB_API_BASE}/contents/${encodedPath}`, {
    method: 'DELETE',
    headers: {
      ...authHeaders(params.token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: `Delete screenshot ${params.fileName}`,
      sha: params.sha,
    }),
  });

  if (!res.ok) {
    let msg = `Delete failed (HTTP ${res.status})`;
    try {
      const err = (await res.json()) as { message?: string };
      if (err.message) msg = err.message;
    } catch {
      // Keep default message
    }
    throw new Error(msg);
  }
}

export function generateScreenshotFileName(extension: 'jpg' | 'webp', indexOffset = 0): string {
  const timestamp = Math.floor(Date.now() / 1000);
  const uniqueSuffix = indexOffset > 0 ? `-${indexOffset}` : '';
  return `shot-${timestamp}${uniqueSuffix}.${extension}`;
}
