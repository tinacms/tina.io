import * as queries from './queries';

const ALL = Object.entries(queries).filter(
  ([name]) => name !== 'STATS_WINDOW_DAYS',
) as [string, string][];

describe('stats queries', () => {
  it.each(ALL)('%s reads only the rolling window', (_name, query) => {
    const rolling = `timestamp >= now() - INTERVAL ${queries.STATS_WINDOW_DAYS} DAY`;
    const wholeDays = `toDate(timestamp) >= today() - ${queries.STATS_WINDOW_DAYS} AND toDate(timestamp) < today()`;
    expect(query.includes(rolling) || query.includes(wholeDays)).toBe(true);
  });

  it.each(ALL.filter(([name]) => name.startsWith('DAILY_')))(
    '%s leaves out today, which is only part of a day',
    (_name, query) => {
      expect(query).toContain('toDate(timestamp) < today()');
    },
  );

  it.each(
    ALL.filter(([, query]) =>
      /'(saved-content|media-manager-content-uploaded)'/.test(query),
    ),
  )('%s leaves out branch and pull request previews', (_name, query) => {
    // The page says previews aren't counted, so every site filter drops them.
    expect(query).toContain('deploy-preview-');
  });

  it.each(ALL)('%s escapes regex dots for HogQL', (_name, query) => {
    // A bare `\.` inside a HogQL string literal reaches the regex as `.`,
    // which matches any character.
    expect(query).not.toMatch(/[^\\]\\\.(?!\\)/);
  });
});
