// Publishing rules for telemetry figures on /stats (tinacms/tinacloud#4741):
// aggregates only, counts rounded down to two significant figures and shown
// as "at least", and nothing published that rests on fewer than 50 people,
// projects or sites.

export const MIN_PUBLISHED_COUNT = 50;

const SIGNIFICANT_FIGURES = 2;

/** 1,234 → 1,200. Rounds down, so "at least" stays true. */
export function floorToSignificantFigures(
  value: number,
  figures = SIGNIFICANT_FIGURES,
): number {
  if (value <= 0) {
    return 0;
  }
  const magnitude = 10 ** (Math.floor(Math.log10(value)) - figures + 1);
  if (magnitude <= 1) {
    return Math.floor(value);
  }
  return Math.floor(value / magnitude) * magnitude;
}

/** A count fit to publish, or null when there is no value or it's under 50. */
export function publishCount(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(value) || value < MIN_PUBLISHED_COUNT) {
    return null;
  }
  return floorToSignificantFigures(value);
}

/** A whole-number percentage, or null when the whole is under 50. */
export function publishShare(
  part: number | null | undefined,
  whole: number | null | undefined,
): number | null {
  if (part == null || whole == null || whole < MIN_PUBLISHED_COUNT) {
    return null;
  }
  return Math.round((part / whole) * 100);
}

/**
 * A count of kinds (countries, languages), published exactly but only when
 * the people it describes reach the threshold.
 */
export function publishDistinct(
  value: number | null | undefined,
  population: number | null | undefined,
): number | null {
  if (value == null || population == null) {
    return null;
  }
  return population < MIN_PUBLISHED_COUNT ? null : value;
}
