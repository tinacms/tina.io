import { getLiveStats } from './getLiveStats';
import {
  AI_APP_BREAKDOWN_QUERY,
  AI_APPS_QUERY,
  BACKEND_QUERY,
  COMMITS_QUERY,
  COUNTRIES_QUERY,
  DAILY_EDITING_QUERY,
  EDITING_QUERY,
  HOSTING_QUERY,
  IMAGES_QUERY,
  NEW_PROJECTS_QUERY,
  PLATFORMS_QUERY,
} from './queries';

const ROWS = {
  [EDITING_QUERY]: {
    editors: 2345,
    live_sites: 1500,
    countries: 80,
    languages: 21,
    english_editors: 1500,
    desktop_editors: 2200,
  },
  [COMMITS_QUERY]: { projects: 1234, commits: 45678 },
  [NEW_PROJECTS_QUERY]: { new_projects: 200, astro: 150 },
  [AI_APPS_QUERY]: { local_developers: 1000, ai_app_developers: 300 },
  [HOSTING_QUERY]: { platform_sites: 400, cloudflare_sites: 120 },
  [BACKEND_QUERY]: { live_sites: 1000, tinacloud_sites: 800 },
  [IMAGES_QUERY]: { images: 6789, uploaders: 300 },
};

// Grouped results, as [first column, ...numbers]. Made-up figures.
const GROUPS: Record<string, { columns: string[]; results: unknown[][] }> = {
  [DAILY_EDITING_QUERY]: {
    columns: ['day', 'editors', 'saves'],
    results: [
      ['2026-12-01', 123, 900],
      ['2026-12-02', 40, 300],
    ],
  },
  [COUNTRIES_QUERY]: {
    columns: ['kind', 'n'],
    results: [
      ['US', 700],
      ['DE', 300],
      ['NZ', 20],
    ],
  },
  [PLATFORMS_QUERY]: {
    columns: ['kind', 'n'],
    results: [
      ['vercel', 200],
      ['cloudflare', 120],
      ['netlify', 30],
    ],
  },
  [AI_APP_BREAKDOWN_QUERY]: {
    columns: ['kind', 'n'],
    results: [
      ['claude', 250],
      ['cursor', 50],
    ],
  },
};

function byId(stats: Awaited<ReturnType<typeof getLiveStats>>) {
  return Object.fromEntries(
    stats.groups.flatMap((g) => g.stats).map((s) => [s.id, s]),
  );
}

describe('getLiveStats', () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.POSTHOG_STATS_API_KEY;

  // Answers PostHog from `rows`, and npm and GitHub with fixed figures.
  // Queries in `failing` answer with an error.
  function serve(
    rows: Record<string, Record<string, number>>,
    failing: string[] = [],
  ) {
    global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('posthog.com')) {
        const query = JSON.parse(String(init?.body)).query.query;
        if (failing.includes(query)) {
          return { ok: false, status: 500 };
        }
        if (GROUPS[query] && Object.keys(rows).length) {
          return { ok: true, json: async () => GROUPS[query] };
        }
        const row = rows[query];
        return row
          ? {
              ok: true,
              json: async () => ({
                columns: Object.keys(row),
                results: [Object.values(row)],
              }),
            }
          : { ok: false, status: 500 };
      }
      if (url.includes('api.npmjs.org/downloads/range')) {
        return {
          ok: true,
          json: async () => ({
            downloads: Array.from({ length: 35 }, (_, i) => ({
              day: `2026-11-${String(i + 1).padStart(2, '0')}`,
              downloads: 1000,
            })),
          }),
        };
      }
      if (url.includes('api.npmjs.org')) {
        return { ok: true, json: async () => ({ downloads: 123456 }) };
      }
      return {
        ok: true,
        json: async () => ({
          stargazers_count: 9876,
          forks_count: 543,
          open_issues_count: 210,
        }),
      };
    }) as unknown as typeof fetch;
  }

  beforeEach(() => {
    process.env.POSTHOG_STATS_API_KEY = 'phx_test';
    jest.spyOn(console, 'error').mockImplementation(() => {});
    serve(ROWS);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env.POSTHOG_STATS_API_KEY = originalKey ?? '';
  });

  it('publishes rounded counts and whole shares', async () => {
    const stats = byId(await getLiveStats());

    expect(stats.editors).toMatchObject({ value: 2300, atLeast: true });
    expect(stats.commits).toMatchObject({ value: 45000, atLeast: true });
    expect(stats.images.value).toBe(6700);
    expect(stats.countries).toMatchObject({ value: 80, atLeast: false });
    expect(stats.english.value).toBe(64);
    expect(stats.astro.value).toBe(75);
    expect(stats['ai-apps'].value).toBe(30);
    expect(stats.tinacloud.value).toBe(80);
    expect(stats.cloudflare.value).toBe(30);
    expect(stats.english.whoCounted).toContain('20 other languages');
  });

  it('publishes npm and GitHub figures exactly', async () => {
    const stats = byId(await getLiveStats());

    expect(stats['npm-tinacms']).toMatchObject({
      value: 123456,
      atLeast: false,
      source: 'npm',
    });
    expect(stats['github-stars'].value).toBe(9876);
  });

  it('leaves only the failed source empty', async () => {
    serve({});
    const stats = byId(await getLiveStats());

    expect(stats.editors.value).toBeNull();
    expect(stats.tinacloud.value).toBeNull();
    expect(stats['npm-tinacms'].value).toBe(123456);
  });

  it('leaves out a chart whose breakdown query failed', async () => {
    serve(ROWS, [COUNTRIES_QUERY, AI_APP_BREAKDOWN_QUERY]);
    const { charts } = await getLiveStats();

    // Not "Other 100%" from an empty list of parts.
    expect(charts.countries).toBeNull();
    expect(charts.aiApps).toBeNull();
    expect(charts.platforms).not.toBeNull();
  });

  it('counts a source that never answers as failed', async () => {
    global.fetch = jest.fn(
      () => new Promise(() => {}),
    ) as unknown as typeof fetch;
    // Fire every timeout at once instead of after 20 seconds.
    const timers = jest.spyOn(global, 'setTimeout').mockImplementation(((
      resolve: () => void,
    ) => {
      Promise.resolve().then(resolve);
      return 0;
    }) as unknown as typeof setTimeout);

    const stats = await getLiveStats();
    timers.mockRestore();

    expect(byId(stats).editors.value).toBeNull();
    expect(byId(stats)['npm-tinacms'].value).toBeNull();
    expect(stats.charts.countries).toBeNull();
  });

  it('hides a share resting on fewer than 50', async () => {
    serve({ ...ROWS, [NEW_PROJECTS_QUERY]: { new_projects: 12, astro: 9 } });
    const stats = byId(await getLiveStats());

    expect(stats.astro.value).toBeNull();
  });

  it('publishes daily series with the same rules', async () => {
    const { charts } = await getLiveStats();

    expect(charts.dailyEditors?.points).toEqual([
      { date: '2026-12-01', value: 120 },
      { date: '2026-12-02', value: null },
    ]);
    expect(charts.dailySaves?.points[0].value).toBe(900);
    expect(charts.dailyCommits).toBeNull();
  });

  it('names only slices resting on 50 or more', async () => {
    const { charts } = await getLiveStats();

    expect(charts.countries?.slices).toEqual([
      { id: 'US', label: 'United States', share: 30 },
      { id: 'DE', label: 'Germany', share: 13 },
      { id: 'other', label: 'Other', share: 57 },
    ]);
    expect(charts.platforms?.slices.map((slice) => slice.id)).toEqual([
      'vercel',
      'cloudflare',
      'other',
    ]);
    expect(charts.aiApps?.slices).toEqual([
      { id: 'none', label: 'No AI app', share: 70 },
      { id: 'claude', label: 'Claude', share: 25 },
      { id: 'cursor', label: 'Cursor', share: 5 },
    ]);
    expect(charts.backends?.slices).toEqual([
      { id: 'tinacloud', label: 'TinaCloud', share: 80 },
      { id: 'self-hosted', label: 'Self-hosted', share: 20 },
    ]);
  });

  it('sums npm days into whole weeks and keeps the last 30 days', async () => {
    const { charts } = await getLiveStats();

    expect(charts.npmWeekly[0].points).toHaveLength(5);
    expect(charts.npmWeekly[0].points[0].value).toBe(7000);
    expect(charts.npmDaily[0].points).toHaveLength(30);
    expect(charts.github).toEqual({
      repo: 'tinacms/tinacms',
      stars: 9876,
      forks: 543,
      openIssues: 210,
    });
  });
});
