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

export type CountedKind = { key: string; count: number | null | undefined };

/**
 * Shares of a whole, for a chart. A part is named only when it rests on 50 or
 * more and has a label; the rest fold into the last slice, `otherLabel`.
 * Null when the whole is under 50.
 */
export function publishBreakdown(
  parts: CountedKind[],
  whole: number | null | undefined,
  {
    label,
    otherLabel = 'Other',
    maxNamed = 8,
  }: {
    label: (key: string) => string | null;
    otherLabel?: string;
    maxNamed?: number;
  },
): { id: string; label: string; share: number }[] | null {
  if (whole == null || whole < MIN_PUBLISHED_COUNT) {
    return null;
  }
  const named = parts
    .filter(
      (part) =>
        part.key !== '' &&
        part.count != null &&
        part.count >= MIN_PUBLISHED_COUNT &&
        label(part.key) != null,
    )
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0))
    .slice(0, maxNamed)
    .map((part) => ({
      id: part.key,
      label: label(part.key) as string,
      share: Math.round(((part.count as number) / whole) * 100),
    }))
    .filter((slice) => slice.share > 0);
  const rest = 100 - named.reduce((sum, slice) => sum + slice.share, 0);
  return rest > 0
    ? [...named, { id: 'other', label: otherLabel, share: rest }]
    : named;
}

/** A daily series, each day published as a count: days under 50 are null. */
export function publishSeries(
  days: { date: string; count: number | null | undefined }[],
): { date: string; value: number | null }[] {
  return days.map((day) => ({
    date: day.date,
    value: publishCount(day.count),
  }));
}
