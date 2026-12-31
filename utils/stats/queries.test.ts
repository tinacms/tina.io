import * as queries from './queries';

const ALL = Object.entries(queries).filter(
  ([name]) => name !== 'STATS_WINDOW_DAYS',
) as [string, string][];

describe('stats queries', () => {
  it.each(ALL)('%s reads only the rolling window', (_name, query) => {
    expect(query).toContain(
      `timestamp >= now() - INTERVAL ${queries.STATS_WINDOW_DAYS} DAY`,
    );
  });

  it.each(ALL)('%s escapes regex dots for HogQL', (_name, query) => {
    // A bare `\.` inside a HogQL string literal reaches the regex as `.`,
    // which matches any character.
    expect(query).not.toMatch(/[^\\]\\\.(?!\\)/);
  });
});
