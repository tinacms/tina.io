import { getLiveStats } from './getLiveStats';
import {
  AI_APPS_QUERY,
  BACKEND_QUERY,
  COMMITS_QUERY,
  EDITING_QUERY,
  HOSTING_QUERY,
  IMAGES_QUERY,
  NEW_PROJECTS_QUERY,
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

function byId(stats: Awaited<ReturnType<typeof getLiveStats>>) {
  return Object.fromEntries(
    stats.groups.flatMap((g) => g.stats).map((s) => [s.id, s]),
  );
}

describe('getLiveStats', () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.POSTHOG_STATS_API_KEY;

  // Answers PostHog from `rows`, and npm and GitHub with fixed figures.
  function serve(rows: Record<string, Record<string, number>>) {
    global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('posthog.com')) {
        const row = rows[JSON.parse(String(init?.body)).query.query];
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
      if (url.includes('api.npmjs.org')) {
        return { ok: true, json: async () => ({ downloads: 123456 }) };
      }
      return { ok: true, json: async () => ({ stargazers_count: 9876 }) };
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

  it('hides a share resting on fewer than 50', async () => {
    serve({ ...ROWS, [NEW_PROJECTS_QUERY]: { new_projects: 12, astro: 9 } });
    const stats = byId(await getLiveStats());

    expect(stats.astro.value).toBeNull();
  });
});
