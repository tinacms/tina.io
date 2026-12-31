// Number, date and scale helpers shared by the /stats charts.

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Full under 10,000, then 12K, 1.2M. One style for every axis tick. */
export function formatCompact(value: number): string {
  if (value < 10_000) {
    return Math.round(value).toLocaleString('en-US');
  }
  if (value < 1_000_000) {
    return `${Math.round(value / 1000)}K`;
  }
  const millions = value / 1_000_000;
  return `${millions < 10 ? millions.toFixed(1).replace(/\.0$/, '') : Math.round(millions)}M`;
}

/** A count as the page shows it: "1,700+" when rounded down. */
export function formatCount(value: number, atLeast = false): string {
  return `${Math.round(value).toLocaleString('en-US')}${atLeast ? '+' : ''}`;
}

function parseDay(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

/** "7 Dec" */
export function formatShortDay(iso: string): string {
  const day = parseDay(iso);
  return `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`;
}

/** "Mon 7 Dec" */
export function formatWeekday(iso: string): string {
  return `${WEEKDAYS[parseDay(iso).getUTCDay()]} ${formatShortDay(iso)}`;
}

/** "Dec", or "Jan 2027" for January, so the year turn is visible. */
export function formatMonth(iso: string): string {
  const day = parseDay(iso);
  const month = MONTHS[day.getUTCMonth()];
  return day.getUTCMonth() === 0 ? `${month} ${day.getUTCFullYear()}` : month;
}

export function monthOf(iso: string): number {
  return parseDay(iso).getUTCMonth();
}

export function isWeekend(iso: string): boolean {
  const weekday = parseDay(iso).getUTCDay();
  return weekday === 0 || weekday === 6;
}

/**
 * Clean ticks from zero that reach past `max`: 0 / 100 / 200, or
 * 0 / 20K / 40K / 60K. At most `count` steps above zero.
 */
export function niceTicks(max: number, count = 3): number[] {
  if (!(max > 0)) {
    return [0, 1];
  }
  const rough = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ??
    10 * magnitude;
  const ticks: number[] = [];
  for (let tick = 0; tick < max + step; tick += step) {
    ticks.push(tick);
    if (tick >= max) {
      break;
    }
  }
  return ticks;
}

/** An SVG path for a column with 4px rounded top corners, square at the base. */
export function columnPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 4,
): string {
  const r = Math.max(0, Math.min(radius, width / 2, height));
  const bottom = y + height;
  return `M${x},${bottom}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${bottom}Z`;
}
