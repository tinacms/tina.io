'use client';

import { motion } from 'framer-motion';
import type { SeriesPoint } from 'utils/stats/types';
import { CAPTION } from '@/component/styles/typography';
import {
  columnPath,
  formatCompact,
  formatCount,
  formatShortDay,
  formatWeekday,
  isWeekend,
  niceTicks,
} from './format';
import { useActivePoint, useElementWidth, useReveal } from './hooks';
import { ChartTooltip } from './Tooltip';

const PAD = { top: 8, right: 4, bottom: 28, left: 44 };

/** The least room, in pixels, a week needs for its date labels not to touch. */
const MIN_WEEK_WIDTH = 72;

/**
 * One column per day, weekends banded. Hover, tap or arrow keys show a day's
 * figure. Days that can't be published leave a gap.
 */
export function ColumnChart({
  points,
  label,
  atLeast,
  color,
  height = 240,
}: {
  points: SeriesPoint[];
  /** What a column counts, read after its number: "editors". */
  label: string;
  atLeast: boolean;
  color: string;
  height?: number;
}) {
  const [box, width] = useElementWidth<HTMLDivElement>();
  const reveal = useReveal<HTMLDivElement>();
  const innerWidth = Math.max(0, width - PAD.left - PAD.right);
  const innerHeight = height - PAD.top - PAD.bottom;
  const band = points.length ? innerWidth / points.length : 0;
  const labelEvery = band * 7 >= MIN_WEEK_WIDTH ? 7 : 14;
  const columnWidth = Math.max(2, Math.min(24, band - 2));
  const ticks = niceTicks(Math.max(0, ...points.map((p) => p.value ?? 0)));
  const top = ticks[ticks.length - 1];
  const y = (value: number) =>
    PAD.top + innerHeight - (value / top) * innerHeight;
  const { active, handlers } = useActivePoint(points.length, (x) =>
    Math.floor((x - PAD.left) / band),
  );
  const activePoint = active == null ? null : points[active];
  const valueText = (value: number | null) =>
    value == null ? 'Fewer than 50' : `${formatCount(value, atLeast)} ${label}`;
  const spoken = points[active ?? points.length - 1];
  const spokenPoint = spoken
    ? `${formatWeekday(spoken.date)}: ${valueText(spoken.value)}`
    : undefined;

  return (
    <div ref={reveal.ref}>
      <div
        ref={box}
        className="relative w-full touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        style={{ height }}
        role="slider"
        aria-label={`${label} per day`}
        aria-valuemin={0}
        aria-valuemax={points.length - 1}
        aria-valuenow={active ?? points.length - 1}
        aria-valuetext={spokenPoint}
        tabIndex={0}
        {...handlers}
      >
        {width > 0 && (
          <svg width={width} height={height} aria-hidden="true">
            {points.map((point, i) =>
              isWeekend(point.date) ? (
                <rect
                  key={`band-${point.date}`}
                  x={PAD.left + i * band}
                  y={PAD.top}
                  width={band}
                  height={innerHeight}
                  fill="var(--chart-band)"
                />
              ) : null,
            )}
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="var(--chart-grid)"
                  strokeWidth={1}
                />
                <text
                  x={PAD.left - 8}
                  y={y(tick)}
                  dy="0.35em"
                  textAnchor="end"
                  className={CAPTION}
                  fill="currentColor"
                >
                  {formatCompact(tick)}
                </text>
              </g>
            ))}
            {points.map((point, i) => {
              if (point.value == null || point.value <= 0) {
                return null;
              }
              const x = PAD.left + i * band + (band - columnWidth) / 2;
              const columnTop = y(point.value);
              return (
                <motion.path
                  key={point.date}
                  d={columnPath(
                    x,
                    columnTop,
                    columnWidth,
                    PAD.top + innerHeight - columnTop,
                  )}
                  fill={color}
                  style={{
                    transformBox: 'fill-box',
                    transformOrigin: 'bottom',
                  }}
                  initial={reveal.animate ? { scaleY: 0 } : false}
                  animate={{
                    scaleY: reveal.shown ? 1 : 0,
                    opacity: active == null || active === i ? 1 : 0.4,
                  }}
                  transition={{
                    scaleY: {
                      duration: 0.6,
                      delay: i * 0.02,
                      ease: [0.16, 1, 0.3, 1],
                    },
                    opacity: { duration: 0.15 },
                  }}
                />
              );
            })}
            {points.map((point, i) =>
              (points.length - 1 - i) % labelEvery === 0 ? (
                <text
                  key={`label-${point.date}`}
                  x={
                    i === points.length - 1
                      ? PAD.left + (i + 1) * band
                      : PAD.left + i * band + band / 2
                  }
                  y={height - 6}
                  textAnchor={i === points.length - 1 ? 'end' : 'middle'}
                  className={CAPTION}
                  fill="currentColor"
                >
                  {formatShortDay(point.date)}
                </text>
              ) : null,
            )}
          </svg>
        )}
        {activePoint && active != null && (
          <ChartTooltip
            x={PAD.left + active * band + band / 2}
            width={width}
            title={formatWeekday(activePoint.date)}
            value={valueText(activePoint.value)}
          />
        )}
      </div>
      <table className="sr-only">
        <caption>{label} per day</caption>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}>
              <th scope="row">{formatWeekday(point.date)}</th>
              <td>{valueText(point.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
