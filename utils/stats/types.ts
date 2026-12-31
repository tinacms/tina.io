// What /api/stats returns and the /stats block renders. Shared by the server
// and the browser, so nothing here may import server code.

export type StatSource = 'PostHog' | 'npm' | 'GitHub';

export type LiveStat = {
  id: string;
  /** A whole number of things, or a percentage. */
  unit: 'count' | 'percent';
  /** Null when the figure is unavailable or too small to publish. */
  value: number | null;
  /** Rounded down from the real count, so shown as "at least". */
  atLeast: boolean;
  /** What the number counts, read after it: "people saved a change…". */
  meaning: string;
  /** Who is and isn't counted. */
  whoCounted?: string;
  source: StatSource;
  sourceUrl?: string;
};

export type LiveStatGroup = {
  id: string;
  title: string;
  stats: LiveStat[];
};

/** One day (or week) of a series. Null when that point can't be published. */
export type SeriesPoint = {
  /** ISO date, YYYY-MM-DD: the day, or the first day of the week. */
  date: string;
  value: number | null;
};

export type LiveSeries = {
  id: string;
  /** What one point counts: "editors", "downloads". */
  label: string;
  /** Points are rounded down, so read as "at least". */
  atLeast: boolean;
  points: SeriesPoint[];
  source: StatSource;
};

/** One named part of a whole, as a whole-number percentage. */
export type BreakdownSlice = {
  id: string;
  label: string;
  share: number;
};

/**
 * A whole split into parts. Parts resting on fewer than 50 fold into "Other",
 * which is always last.
 */
export type LiveBreakdown = {
  id: string;
  /** What the whole is: "editors", "live sites on a host's address". */
  of: string;
  slices: BreakdownSlice[];
  source: StatSource;
};

export type GitHubRepoStats = {
  repo: string;
  stars: number | null;
  forks: number | null;
  openIssues: number | null;
};

export type LiveCharts = {
  dailyEditors: LiveSeries | null;
  dailySaves: LiveSeries | null;
  dailyCommits: LiveSeries | null;
  /** Daily npm downloads over npm's last 30 days, one series per package. */
  npmDaily: LiveSeries[];
  /** Weekly npm downloads over npm's last year, one series per package. */
  npmWeekly: LiveSeries[];
  countries: LiveBreakdown | null;
  languages: LiveBreakdown | null;
  devices: LiveBreakdown | null;
  platforms: LiveBreakdown | null;
  backends: LiveBreakdown | null;
  aiApps: LiveBreakdown | null;
  templates: LiveBreakdown | null;
  github: GitHubRepoStats | null;
};

export type LiveStats = {
  /** When these figures were computed (ISO). */
  generatedAt: string;
  /** Length of the rolling window, in days. */
  windowDays: number;
  groups: LiveStatGroup[];
  charts: LiveCharts;
};
