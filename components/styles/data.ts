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
  /** Gridlines and baselines. */
  rule: 'data-rule',
} as const;

export type DataColour = 'lead' | 'compare' | 'context';
