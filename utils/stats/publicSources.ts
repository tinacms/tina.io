// Figures anyone can check: npm downloads and the GitHub repo.

import type { GitHubRepoStats, SeriesPoint } from './types';

export const NPM_PACKAGES = ['tinacms', '@tinacms/cli', 'create-tina-app'];

export const GITHUB_REPO = 'tinacms/tinacms';

/** Downloads over npm's last 30 days, or null when npm doesn't answer. */
export async function fetchNpmDownloads(name: string): Promise<number | null> {
  try {
    const response = await fetch(
      `https://api.npmjs.org/downloads/point/last-month/${name}`,
    );
    if (!response.ok) {
      return null;
    }
    const body = await response.json();
    return typeof body?.downloads === 'number' ? body.downloads : null;
  } catch {
    return null;
  }
}

/** Downloads per day over npm's last year, oldest first, or null. */
export async function fetchNpmDailyDownloads(
  name: string,
): Promise<SeriesPoint[] | null> {
  try {
    const response = await fetch(
      `https://api.npmjs.org/downloads/range/last-year/${name}`,
    );
    if (!response.ok) {
      return null;
    }
    const body = await response.json();
    if (!Array.isArray(body?.downloads)) {
      return null;
    }
    return body.downloads.map((day: { day: string; downloads: number }) => ({
      date: day.day,
      value: typeof day.downloads === 'number' ? day.downloads : null,
    }));
  } catch {
    return null;
  }
}

/**
 * Days summed into weeks of seven, ending on the last day, so the newest week
 * is a whole week. A leftover part-week at the start is dropped.
 */
export function sumIntoWeeks(days: SeriesPoint[]): SeriesPoint[] {
  const weeks: SeriesPoint[] = [];
  for (let end = days.length; end - 7 >= 0; end -= 7) {
    const week = days.slice(end - 7, end);
    const missing = week.some((day) => day.value == null);
    weeks.unshift({
      date: week[0].date,
      value: missing
        ? null
        : week.reduce((sum, day) => sum + (day.value as number), 0),
    });
  }
  return weeks;
}

export async function fetchGitHubRepo(): Promise<GitHubRepoStats | null> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
  };
  if (process.env.GITHUB_STAR_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_STAR_TOKEN}`;
  }
  try {
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}`,
      {
        headers,
      },
    );
    if (!response.ok) {
      return null;
    }
    const body = await response.json();
    const count = (value: unknown) =>
      typeof value === 'number' ? value : null;
    return {
      repo: GITHUB_REPO,
      stars: count(body?.stargazers_count),
      forks: count(body?.forks_count),
      openIssues: count(body?.open_issues_count),
    };
  } catch {
    return null;
  }
}

/** Stars on the repo, or null when GitHub doesn't answer. */
export async function fetchGitHubStars(): Promise<number | null> {
  return (await fetchGitHubRepo())?.stars ?? null;
}
