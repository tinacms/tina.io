import { tinaField } from 'tinacms/dist/react';
import { DATA } from '@/component/styles/data';
import { CAPTION, LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { Legend } from './Legend';
import { Tooltip } from './Tooltip';
import type { TrendData } from './types';

/** Gridlines: the axis top is the next multiple of this above the data. */
const TICK = 20;
const SMALL_TICK = 10;

/** How far up the plot a point has to be for a label to fit under it. */
const ROOM_BELOW = 0.15;

/** Change over time, for one series or two. Only the two ends carry values. */
export const Trend = ({ data }: { data: TrendData }) => {
  const points = data.points ?? [];
  if (points.length < 2) {
    return null;
  }
  const hasCompare = Boolean(data.compareName);
  const highest = Math.max(
    1,
    ...points.flatMap((point) => [point.value ?? 0, point.compareValue ?? 0]),
  );
  const tick = highest > TICK * 2 ? TICK : SMALL_TICK;
  const top = Math.ceil(highest / tick) * tick;
  const ticks = Array.from({ length: top / tick + 1 }, (_, i) => i * tick);

  const x = (index: number) => (index / (points.length - 1)) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const path = (key: 'value' | 'compareValue') =>
    points
      .map((point, i) => `${i ? 'L' : 'M'}${x(i)} ${y(point[key] ?? 0)}`)
      .join('');

  const series = [
    ...(hasCompare
      ? [{ key: 'compareValue' as const, colour: 'compare' as const }]
      : []),
    { key: 'value' as const, colour: 'lead' as const },
  ];
  const last = points.length - 1;
  // Keep the first value off a line that climbs away from it, unless the
  // point is so low that the label would land on the axis.
  const startsBelow = (key: 'value' | 'compareValue') =>
    points[1][key] > points[0][key] && points[0][key] / top > ROOM_BELOW;

  return (
    <div className="flex flex-col gap-4">
      {hasCompare && (
        <Legend
          items={[
            { name: data.leadName, colour: 'lead' },
            { name: data.compareName, colour: 'compare' },
          ]}
        />
      )}
      <div className="pb-8 pl-10 pr-12 pt-6">
        <div className="relative h-60">
          {/* Every position below is calculated from the data, so set inline. */}
          {ticks.map((value) => (
            <span
              key={value}
              aria-hidden="true"
              className={`${CAPTION} absolute -left-10 -translate-y-1/2`}
              style={{ top: `${y(value)}%` }}
            >
              {formatValue(value, data.unit)}
            </span>
          ))}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {ticks.map((value) => (
              <line
                key={value}
                x1="0"
                x2="100"
                y1={y(value)}
                y2={y(value)}
                className={`${DATA.rule} stroke-current`}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {series.map(({ key, colour }) => (
              <path
                key={key}
                d={path(key)}
                fill="none"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className={`${DATA[colour]} stroke-current`}
              />
            ))}
          </svg>
          {data.events?.map((event, i) => {
            const at = points.findIndex((point) => point.label === event.at);
            if (at < 0) {
              return null;
            }
            // Neighbouring events face away from each other.
            const facesLeft = i % 2 === 0;
            return (
              <div
                key={event.text}
                className={cn(
                  'absolute inset-y-0 flex w-28 items-end border-slate-300 pb-1 sm:w-36',
                  facesLeft
                    ? '-translate-x-full justify-end border-r pr-2 text-right'
                    : 'border-l pl-2',
                )}
                style={{ left: `${x(at)}%` }}
                data-tina-field={tinaField(event as never, 'text')}
              >
                <span className={CAPTION}>{event.text}</span>
              </div>
            );
          })}
          {series.map(({ key, colour }) =>
            [0, last].map((i) => (
              <span
                key={`${key}-${i}`}
                className="absolute"
                style={{ left: `${x(i)}%`, top: `${y(points[i][key] ?? 0)}%` }}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    DATA[colour],
                    'absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-2 ring-white',
                  )}
                />
                <span
                  className={cn(
                    LABEL,
                    'absolute whitespace-nowrap',
                    i === last && 'left-3 -translate-y-1/2',
                    i === 0 && '-left-1',
                    i === 0 && (startsBelow(key) ? 'top-2.5' : 'bottom-2.5'),
                  )}
                >
                  {formatValue(points[i][key], data.unit)}
                </span>
              </span>
            )),
          )}
          {points.map((point, i) => (
            <span
              key={point.label}
              className="group absolute inset-y-0 w-6 -translate-x-1/2"
              style={{ left: `${x(i)}%` }}
              data-tina-field={tinaField(point as never, 'value')}
            >
              <Tooltip
                className={cn(i === last && 'left-auto right-0 translate-x-0')}
              >
                {point.label}:{' '}
                {hasCompare
                  ? `${data.leadName} ${formatValue(point.value, data.unit)}, ${data.compareName} ${formatValue(point.compareValue, data.unit)}`
                  : formatValue(point.value, data.unit)}
              </Tooltip>
              <span
                className={cn(
                  CAPTION,
                  'absolute left-1/2 top-full -translate-x-1/2 pt-2',
                  // Every other label on phones, always keeping the last.
                  (last - i) % 2 === 1 && 'hidden sm:block',
                )}
              >
                {point.label}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
