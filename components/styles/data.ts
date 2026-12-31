/**
 * Series colours for charts. Each class sets `color` only, so a mark paints
 * itself with `bg-current`, `fill-current` or `stroke-current`. The tokens are
 * in app/global.css and the classes in styles/tailwind.css.
 *
 * Text never wears a series colour: labels and values keep their type role.
 */
export const DATA = {
  /** What the chart is about. Orange. */
  lead: 'data-lead',
  /** The one thing the lead is compared with. Blue. */
  compare: 'data-compare',
  /** Everything else, including last year. Slate. Always label these marks. */
  context: 'data-context',
  /** The lead at rest, beside a highlighted lead. */
  leadSoft: 'data-lead-soft',
  /** Areas big enough to hold white text. Put ON_DARK on what's inside. */
  leadArea: 'data-lead-area',
  compareArea: 'data-compare-area',
  /** Gridlines and baselines. */
  rule: 'data-rule',
} as const;

/** Full-screen backgrounds. Night and blue need ON_DARK on their content. */
export const BAND = {
  night: 'band-night',
  blue: 'band-blue',
  sky: 'band-sky',
  ground: 'band-ground',
  dawn: 'band-dawn',
  /** Dawn the other way up, to carry on under it. */
  dusk: 'band-dusk',
  /** Midnight to midnight, left to right. Text needs a night veil over it. */
  day: 'band-day',
} as const;
