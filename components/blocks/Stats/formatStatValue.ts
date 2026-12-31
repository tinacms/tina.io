import type { LiveStat } from 'utils/stats/types';

/**
 * How a figure reads on the page and to a screen reader. Rounded counts get a
 * "+" ("1,200+", read as "at least 1,200"). A figure that's unavailable or
 * too small to publish shows a dash.
 */
export function formatStatValue(
  stat: Pick<LiveStat, 'value' | 'unit' | 'atLeast'>,
): {
  text: string;
  spoken: string;
} {
  if (stat.value == null) {
    return { text: '—', spoken: 'Not available' };
  }
  if (stat.unit === 'percent') {
    return { text: `${stat.value}%`, spoken: `${stat.value}%` };
  }
  const number = stat.value.toLocaleString('en-US');
  if (stat.atLeast) {
    return { text: `${number}+`, spoken: `at least ${number}` };
  }
  return { text: number, spoken: number };
}
