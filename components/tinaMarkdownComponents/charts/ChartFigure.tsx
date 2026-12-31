import type { ReactNode } from 'react';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import {
  NumbersTable,
  type Table,
} from '../../blocks-v2/wrapped/parts/NumbersTable';

export type Series = { name?: string; colour: string };

type ChartFigureProps = {
  title?: string;
  subtitle?: string;
  /** Names for the colours. Leave out when the chart names its own marks. */
  legend?: Series[];
  /** Shown on request, for values the chart doesn't label. */
  table?: Table;
  children: ReactNode;
};

/** The frame every chart in an article shares: title, key, chart, numbers. */
export const ChartFigure = ({
  title,
  subtitle,
  legend,
  table,
  children,
}: ChartFigureProps) => (
  <figure className="my-8 flex w-full flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 md:p-6">
    <figcaption className="flex flex-col gap-1">
      <span className={LABEL}>{title}</span>
      {subtitle && <span className={CAPTION}>{subtitle}</span>}
    </figcaption>
    {legend && (
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        {legend.map(({ name, colour }) => (
          <span key={name} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn(colour, 'size-3 rounded-sm bg-current')}
            />
            <span className={CAPTION}>{name}</span>
          </span>
        ))}
      </div>
    )}
    {children}
    {table && <NumbersTable table={table} />}
  </figure>
);
