// Runs a HogQL query against the TinaCloud PostHog project from the server.
// The key is a PostHog personal API key with only the `query:read` scope.

const DEFAULT_HOST = 'https://us.posthog.com';
const DEFAULT_PROJECT_ID = '237683';

export type HogQLRow = Record<string, number | null>;

export async function runHogQL(query: string): Promise<HogQLRow | null> {
  const apiKey = process.env.POSTHOG_STATS_API_KEY;
  if (!apiKey) {
    return null;
  }
  const host = process.env.POSTHOG_STATS_HOST || DEFAULT_HOST;
  const projectId = process.env.POSTHOG_STATS_PROJECT_ID || DEFAULT_PROJECT_ID;

  try {
    const response = await fetch(`${host}/api/projects/${projectId}/query/`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: { kind: 'HogQLQuery', query },
        name: 'tina.io /stats',
      }),
    });
    if (!response.ok) {
      console.error(`PostHog query failed: HTTP ${response.status}`);
      return null;
    }
    const body = await response.json();
    const columns: string[] = body?.columns ?? [];
    const row: unknown[] = body?.results?.[0];
    if (!row) {
      return null;
    }
    return Object.fromEntries(
      columns.map((column, i) => [column, toNumber(row[i])]),
    );
  } catch (error) {
    console.error('PostHog query failed:', error);
    return null;
  }
}

function toNumber(value: unknown): number | null {
  const number = Number(value);
  return value == null || Number.isNaN(number) ? null : number;
}
