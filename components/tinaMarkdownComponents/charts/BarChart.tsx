import { Fragment } from 'react';
import { DATA } from '@/component/styles/data';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../../blocks-v2/wrapped/format';
import { ChartFigure } from './ChartFigure';

export type BarChartProps = {
  title?: string;
  subtitle?: string;
  unit?: string;
  valueName?: string;
  compareName?: string;
  extraName?: string;
  rows?: {
    label?: string;
    value?: number;
    compareValue?: number;
    highlight?: boolean;
    extra?: number;
  }[];
};

/**
 * Labelled bars, one row for each name. Rows can have a second bar to compare
 * with, drawn above the first because it's usually the earlier one.
 */
export const BarChart = ({
  title,
  subtitle,
  unit,
  valueName,
  compareName,
  extraName,
  rows: allRows,
}: BarChartProps) => {
  const rows = allRows ?? [];
  const highest = Math.max(
    ...rows.flatMap((row) => [row.value ?? 0, row.compareValue ?? 0]),
    Number.MIN_VALUE,
  );
  const anyHighlight = rows.some((row) => row.highlight);

  return (
    <ChartFigure
      title={title}
      subtitle={subtitle}
      legend={
        compareName
          ? [
              { name: compareName, colour: DATA.compare },
              { name: valueName, colour: DATA.lead },
            ]
          : undefined
      }
      table={
        extraName
          ? {
              name: title,
              headings: ['', valueName ?? title ?? '', extraName],
              rows: rows.map((row) => [
                row.label ?? '',
                formatValue(row.value ?? 0, unit),
                formatValue(row.extra ?? 0),
              ]),
            }
          : undefined
      }
    >
      <dl className="grid grid-cols-[fit-content(8rem)_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
        {rows.map((row) => (
          <Fragment key={row.label}>
            <dt className={CAPTION}>{row.label}</dt>
            <dd className={cn('flex flex-col', compareName && 'py-1')}>
              {compareName && (
                <Bar
                  name={compareName}
                  value={row.compareValue ?? 0}
                  unit={unit}
                  highest={highest}
                  colour={DATA.compare}
                />
              )}
              <Bar
                name={compareName && valueName}
                value={row.value ?? 0}
                unit={unit}
                highest={highest}
                colour={
                  anyHighlight && !row.highlight ? DATA.context : DATA.lead
                }
              />
            </dd>
          </Fragment>
        ))}
      </dl>
    </ChartFigure>
  );
};

type BarProps = {
  /** Which of two bars this is, for screen readers. */
  name?: string;
  value: number;
  unit?: string;
  highest: number;
  colour: string;
};

/** The padding is where the longest bar's number goes. */
const Bar = ({ name, value, unit, highest, colour }: BarProps) => (
  <span className="flex items-center gap-2 pr-16">
    <span
      aria-hidden="true"
      className={cn(colour, 'h-4 shrink-0 rounded-r bg-current')}
      style={{ width: percentOf(value, highest) }}
    />
    <span className={`${LABEL} whitespace-nowrap`}>
      {name && <span className="sr-only">{name}: </span>}
      {formatValue(value, unit)}
    </span>
  </span>
);
