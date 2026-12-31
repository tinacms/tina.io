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

export type LiveStats = {
  /** When these figures were computed (ISO). */
  generatedAt: string;
  /** Length of the rolling window, in days. */
  windowDays: number;
  groups: LiveStatGroup[];
};
