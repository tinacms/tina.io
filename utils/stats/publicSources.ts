// Figures anyone can check: npm downloads and GitHub stars.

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

export async function fetchGitHubStars(): Promise<number | null> {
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
    return typeof body?.stargazers_count === 'number'
      ? body.stargazers_count
      : null;
  } catch {
    return null;
  }
}
