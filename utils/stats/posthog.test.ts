import { runHogQL } from './posthog';

describe('runHogQL', () => {
  const originalFetch = global.fetch;
  const originalKey = process.env.POSTHOG_STATS_API_KEY;

  afterEach(() => {
    global.fetch = originalFetch;
    process.env.POSTHOG_STATS_API_KEY = originalKey ?? '';
  });

  it('returns null without asking PostHog when there is no key', async () => {
    process.env.POSTHOG_STATS_API_KEY = '';
    global.fetch = jest.fn() as unknown as typeof fetch;

    expect(await runHogQL('SELECT 1')).toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('maps the first row to its column names', async () => {
    process.env.POSTHOG_STATS_API_KEY = 'phx_test';
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        columns: ['editors', 'live_sites'],
        results: [[1234, '1500']],
      }),
    }) as unknown as typeof fetch;

    expect(await runHogQL('SELECT 1')).toEqual({
      editors: 1234,
      live_sites: 1500,
    });
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe('https://us.posthog.com/api/projects/237683/query/');
    expect(init.headers.Authorization).toBe('Bearer phx_test');
    expect(JSON.parse(init.body).query).toEqual({
      kind: 'HogQLQuery',
      query: 'SELECT 1',
    });
  });

  it('returns null when PostHog refuses the query', async () => {
    process.env.POSTHOG_STATS_API_KEY = 'phx_test';
    jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest
      .fn()
      .mockResolvedValue({ ok: false, status: 403 }) as unknown as typeof fetch;

    expect(await runHogQL('SELECT 1')).toBeNull();
  });
});
