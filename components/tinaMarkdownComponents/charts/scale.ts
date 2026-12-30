/** Round numbers for an axis, from 0 to just past the highest value. */
export const niceTicks = (highest: number, steps = 4) => {
  if (!(highest > 0)) {
    return [0, 1];
  }
  const rough = highest / steps;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10].find((size) => size * magnitude >= rough) * magnitude;
  const count = Math.ceil(highest / step);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
};

/** Moves two label positions apart, evenly, until neither covers the other. */
export const spread = ([a, b]: [number, number], gap: number) => {
  const overlap = gap - Math.abs(a - b);
  if (overlap <= 0) {
    return [a, b];
  }
  const nudge = (a >= b ? overlap : -overlap) / 2;
  return [a + nudge, b - nudge];
};

/**
 * Whether a label along the bottom still shows on a phone. Every second one
 * does, and always the last.
 */
export const showsOnPhone = (index: number, count: number) =>
  index === count - 1 || (index % 2 === 0 && index !== count - 2);
