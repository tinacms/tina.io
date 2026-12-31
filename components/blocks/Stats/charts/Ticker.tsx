import { BODY_SMALL, LABEL } from '@/component/styles/typography';

export type TickerItem = { id: string; figure: string; text: string };

/**
 * Every headline figure on a tape that scrolls sideways. It pauses under the
 * pointer or keyboard focus, and stands still for reduced motion, where it
 * scrolls by hand instead. The list is drawn twice so the loop is seamless;
 * the copy is hidden from screen readers.
 */
export function Ticker({ items }: { items: TickerItem[] }) {
  if (!items.length) {
    return null;
  }
  const row = (copy: boolean) => (
    <ul
      aria-hidden={copy || undefined}
      className="flex shrink-0 items-center gap-10 pr-10"
    >
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-baseline gap-2 whitespace-nowrap"
        >
          <span
            aria-hidden="true"
            className="size-1.5 self-center rounded-full bg-[var(--chart-1)]"
          />
          <span className={`tabular-nums ${LABEL}`}>{item.figure}</span>
          <span className={BODY_SMALL}>{item.text}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <section
      aria-label="Headline figures"
      className="stats-ticker relative overflow-hidden rounded-2xl border border-gray-200/80 bg-white/60 py-4 shadow-lg backdrop-blur-sm motion-reduce:overflow-x-auto"
    >
      <div className="stats-ticker-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
