// Runs a HogQL query against the TinaCloud PostHog project from the server.
// The key is a PostHog personal API key with only the `query:read` scope.

const DEFAULT_HOST = 'https://us.posthog.com';
const DEFAULT_PROJECT_ID = '237683';

export type HogQLRow = Record<string, number | null>;

/** A row of a grouped query: the group's name, and its numbers. */
export type HogQLGroupRow = { key: string; values: HogQLRow };

/** Every row a query returns, or null when PostHog can't be asked. */
async function runHogQLQuery(
  query: string,
): Promise<{ columns: string[]; rows: unknown[][] } | null> {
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
    return { columns: body?.columns ?? [], rows: body?.results ?? [] };
  } catch (error) {
    console.error('PostHog query failed:', error);
    return null;
  }
}

/** The first row of a query, every column as a number. */
export async function runHogQL(query: string): Promise<HogQLRow | null> {
  const result = await runHogQLQuery(query);
  const row = result?.rows[0];
  if (!result || !row) {
    return null;
  }
  return Object.fromEntries(
    result.columns.map((column, i) => [column, toNumber(row[i])]),
  );
}

/**
 * Every row of a grouped query. The first column names the group (a day, a
 * country) and the rest are numbers.
 */
export async function runHogQLGroups(
  query: string,
): Promise<HogQLGroupRow[] | null> {
  const result = await runHogQLQuery(query);
  if (!result) {
    return null;
  }
  const [, ...numberColumns] = result.columns;
  return result.rows.map((row) => ({
    key: String(row[0] ?? ''),
    values: Object.fromEntries(
      numberColumns.map((column, i) => [column, toNumber(row[i + 1])]),
    ),
  }));
}

function toNumber(value: unknown): number | null {
  const number = Number(value);
  return value == null || Number.isNaN(number) ? null : number;
}
