import { CAPTION, SURFACE } from '@/component/styles/typography';
import { cn } from '@/lib/utils';

/** Shows on hover of the nearest `group`. The same values are in the table. */
export const Tooltip = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <span
    aria-hidden="true"
    className={cn(
      SURFACE.neutral,
      'pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded px-2 py-1 shadow-sm group-hover:block',
      className,
    )}
  >
    <span className={CAPTION}>{children}</span>
  </span>
);
