import { DATA } from '@/component/styles/data';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../../blocks-v2/wrapped/format';
import { ChartFigure } from './ChartFigure';
import { niceTicks, showsOnPhone, spread } from './scale';

export type LineChartProps = {
  title?: string;
  subtitle?: string;
  unit?: string;
  valueName?: string;
  compareName?: string;
  points?: { label?: string; value?: number; compareValue?: number }[];
};

/** How much of the chart's height one line's name and number take up. */
const LABEL_HEIGHT = 0.24;

/**
 * One or two lines over time. Two lines are each named where they end, so
 * there's no key to look up, and the numbers in between are in the table underneath.
 */
export const LineChart = ({
  title,
  subtitle,
  unit,
  valueName,
  compareName,
  points: allPoints,
}: LineChartProps) => {
  const points = allPoints ?? [];
  if (!points.length) {
    return null;
  }
  const last = points.length - 1;
  const lines = [
    {
      name: valueName,
      colour: DATA.lead,
      values: points.map((point) => point.value ?? 0),
    },
    ...(compareName
      ? [
          {
            name: compareName,
            colour: DATA.compare,
            values: points.map((point) => point.compareValue ?? 0),
          },
        ]
      : []),
  ];
  const ticks = niceTicks(Math.max(...lines.flatMap((line) => line.values)));
  const top = ticks[ticks.length - 1];
  const across = (index: number) => percentOf(index, last || 1);
  const ends = lines.map((line) => line.values[last]);
  const labelsAt =
    ends.length === 2 ? spread([ends[0], ends[1]], top * LABEL_HEIGHT) : ends;
  const summary = lines
    .map(
      ({ name, values }) =>
        `${name}: ${formatValue(values[0], unit)} in ${points[0].label}, ${formatValue(values[last], unit)} in ${points[last].label}`,
    )
    .join('. ');

  return (
    <ChartFigure
      title={title}
      subtitle={subtitle}
      table={{
        name: title,
        unit,
        headings: ['', ...lines.map((line) => line.name ?? '')],
        rows: points.map((point, i) => [
          point.label ?? '',
          ...lines.map((line) => line.values[i]),
        ]),
      }}
    >
      <div
        role="img"
        aria-label={`Line chart. ${summary}.`}
        className="pb-8 pl-10 pr-20 pt-4"
      >
        <div className="relative h-48 md:h-64">
          {ticks.map((tick) => (
            <div
              key={tick}
              className="absolute -left-10 right-0 flex translate-y-1/2 items-center"
              style={{ bottom: percentOf(tick, top) }}
            >
              <span className={`${CAPTION} w-10 shrink-0`}>
                {formatValue(tick, unit)}
              </span>
              <span
                className={cn(DATA.rule, 'flex-1 border-t border-current')}
              />
            </div>
          ))}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${last || 1} ${top}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {[...lines].reverse().map(({ name, colour, values }) => (
              <polyline
                key={name}
                points={values
                  .map((value, i) => `${i},${top - value}`)
                  .join(' ')}
                className={cn(colour, 'fill-none stroke-current stroke-2')}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {lines.map(({ name, colour }, i) => (
            <span key={name}>
              <span
                className={cn(
                  colour,
                  'absolute left-full size-3 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white bg-current',
                )}
                style={{ bottom: percentOf(ends[i], top) }}
              />
              <span
                className="absolute left-full flex translate-y-1/2 flex-col whitespace-nowrap pl-3"
                style={{ bottom: percentOf(labelsAt[i], top) }}
              >
                <span className={LABEL}>{formatValue(ends[i], unit)}</span>
                {compareName && <span className={CAPTION}>{name}</span>}
              </span>
            </span>
          ))}
          {points.map((point, i) => (
            <span
              key={point.label}
              className={cn(
                CAPTION,
                'absolute top-full -translate-x-1/2 pt-3',
                !showsOnPhone(i, points.length) && 'invisible sm:visible',
              )}
              style={{ left: across(i) }}
            >
              {point.label}
            </span>
          ))}
        </div>
      </div>
    </ChartFigure>
  );
};
