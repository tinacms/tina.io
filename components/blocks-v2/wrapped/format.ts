/** 1334 → "1,334", 28 with "%" → "28%". */
export const formatValue = (value: number, unit?: string | null) =>
  `${(value ?? 0).toLocaleString('en-US')}${unit ?? ''}`;

/**
 * How long to draw a bar, as a CSS length. Calculated from the data, which is
 * the one case where a chart sets a size inline.
 */
export const percentOf = (value: number | null | undefined, max: number) =>
  `${((value ?? 0) / max) * 100}%`;

/** "410, 295, 200" → [410, 295, 200]. */
export const parseNumbers = (list?: string | null) =>
  (list ?? '')
    .split(',')
    .map((number) => Number.parseFloat(number))
    .filter((number) => !Number.isNaN(number));

/** 14 → "2 pm". */
export const formatHour = (hour: number) => {
  const whole = Math.floor(hour) % 24;
  return `${whole % 12 || 12} ${whole < 12 ? 'am' : 'pm'}`;
};
