import { useCallback, useEffect, useState } from 'react';
import {
  fetchAllReleases,
  fetchLatestRelease,
  fetchScreenshots,
  findApkAsset,
  type GitHubAsset,
  type GitHubRelease,
  type GitHubScreenshot,
} from '../lib/github';

export interface ReleasesState {
  loading: boolean;
  error: string | null;
  latestRelease: GitHubRelease | null;
  latestApk: GitHubAsset | null;
  allReleases: GitHubRelease[];
  reload: () => Promise<void>;
}

export function useReleases(): ReleasesState {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latestRelease, setLatestRelease] = useState<GitHubRelease | null>(null);
  const [allReleases, setAllReleases] = useState<GitHubRelease[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [latest, list] = await Promise.all([
        fetchLatestRelease().catch(() => null),
        fetchAllReleases().catch((err) => {
          throw err;
        }),
      ]);

      let resolvedLatest = latest;
      if (!resolvedLatest && list.length > 0) {
        resolvedLatest = list[0] ?? null;
      }

      setLatestRelease(resolvedLatest);
      setAllReleases(list);
    } catch (err) {
      setLatestRelease(null);
      setAllReleases([]);
      setError(
        err instanceof Error ? err.message : 'Unable to reach GitHub releases.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const latestApk = findApkAsset(latestRelease);

  return {
    loading,
    error,
    latestRelease,
    latestApk,
    allReleases,
    reload: load,
  };
}

export function useScreenshots() {
  const [loading, setLoading] = useState(true);
  const [screenshots, setScreenshots] = useState<GitHubScreenshot[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await fetchScreenshots();
      setScreenshots(items);
    } catch {
      setScreenshots([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { loading, screenshots, reload: load };
}
