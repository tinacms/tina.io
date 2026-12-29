/** 1334 → "1,334", 28 with "%" → "28%". */
export const formatValue = (value: number, unit?: string | null) =>
  `${(value ?? 0).toLocaleString('en-US')}${unit ?? ''}`;

/**
 * The change between two values, in words a reader can use. Percentages change
 * by points ("+11 points"); anything else changes by a percentage ("+88%").
 */
export const formatChange = (
  before: number,
  after: number,
  unit?: string | null,
) => {
  const isShare = unit === '%';
  if (!isShare && !before) {
    return '';
  }
  const change = Math.round(
    isShare ? after - before : ((after - before) / before) * 100,
  );
  if (change === 0) {
    return 'No change';
  }
  const sign = change > 0 ? '+' : '−';
  const size = Math.abs(change);
  if (!isShare) {
    return `${sign}${size}%`;
  }
  return `${sign}${size} ${size === 1 ? 'point' : 'points'}`;
};

/**
 * How long to draw a bar, as a CSS length. Calculated from the data, which is
 * the one case where a chart sets a size inline.
 */
export const percentOf = (value: number | null | undefined, max: number) =>
  `${((value ?? 0) / max) * 100}%`;
