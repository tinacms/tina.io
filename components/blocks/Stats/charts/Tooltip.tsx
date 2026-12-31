import { CAPTION, LABEL } from '@/component/styles/typography';

/**
 * The hover card over a chart. `x` is the pointer's position in the chart;
 * the card stays inside it.
 */
export function ChartTooltip({
  x,
  width,
  title,
  value,
}: {
  x: number;
  width: number;
  title: string;
  value: string;
}) {
  const cardWidth = 168;
  const left = Math.max(0, Math.min(width - cardWidth, x - cardWidth / 2));
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-2 z-10 -translate-y-full rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-[var(--shadow-soft)]"
      style={{ left, width: cardWidth }}
    >
      <span className={`block ${CAPTION}`}>{title}</span>
      <span className={`block ${LABEL}`}>{value}</span>
    </div>
  );
}
