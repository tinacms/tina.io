'use client';

import { motion } from 'framer-motion';
import { useId } from 'react';
import type { SeriesPoint } from 'utils/stats/types';
import { CAPTION, LABEL } from '@/component/styles/typography';
import {
  formatCompact,
  formatCount,
  formatMonth,
  formatShortDay,
  monthOf,
  niceTicks,
} from './format';
import { useActivePoint, useElementWidth, useReveal } from './hooks';
import { ChartTooltip } from './Tooltip';

const PAD = { top: 16, right: 56, bottom: 28, left: 48 };

/** Points joined into a path, with a gap wherever a point is missing. */
function linePath(
  points: SeriesPoint[],
  x: (i: number) => number,
  y: (v: number) => number,
): string {
  let path = '';
  let pen = false;
  points.forEach((point, i) => {
    if (point.value == null) {
      pen = false;
      return;
    }
    path += `${pen ? 'L' : 'M'}${x(i)},${y(point.value)}`;
    pen = true;
  });
  return path;
}

/**
 * One series over time: a 2px line on a light wash, the newest value labelled
 * at its end, and a crosshair that reads any week.
 */
export function LineChart({
  points,
  label,
  color,
  pointTitle,
  height = 280,
}: {
  points: SeriesPoint[];
  /** What a point counts, read after its number: "downloads". */
  label: string;
  color: string;
  /** How a point's date reads in the tooltip. */
  pointTitle: (date: string) => string;
  height?: number;
}) {
  const clipId = `reveal-${useId().replace(/:/g, '')}`;
  const [box, width] = useElementWidth<HTMLDivElement>();
  const reveal = useReveal<HTMLDivElement>();
  const innerWidth = Math.max(0, width - PAD.left - PAD.right);
  const innerHeight = height - PAD.top - PAD.bottom;
  const step = points.length > 1 ? innerWidth / (points.length - 1) : 0;
  const ticks = niceTicks(Math.max(0, ...points.map((p) => p.value ?? 0)));
  const top = ticks[ticks.length - 1];
  const x = (i: number) => PAD.left + i * step;
  const y = (value: number) =>
    PAD.top + innerHeight - (value / top) * innerHeight;
  const { active, handlers } = useActivePoint(points.length, (px) =>
    Math.round((px - PAD.left) / (step || 1)),
  );

  const line = linePath(points, x, y);
  const lastIndex = points.length - 1;
  const last = points[lastIndex];
  const area =
    line && points[0]?.value != null && last?.value != null
      ? `${line}L${x(lastIndex)},${PAD.top + innerHeight}L${x(0)},${PAD.top + innerHeight}Z`
      : '';

  // A month label where the month changes, if there's room since the last.
  const monthLabels: number[] = [];
  points.forEach((point, i) => {
    const previous = monthLabels[monthLabels.length - 1];
    if (
      i > 0 &&
      monthOf(point.date) !== monthOf(points[i - 1].date) &&
      (previous == null || (i - previous) * step >= 56)
    ) {
      monthLabels.push(i);
    }
  });

  const activePoint = active == null ? null : points[active];
  const spoken = points[active ?? lastIndex];
  const spokenPoint = spoken
    ? `${pointTitle(spoken.date)}: ${spoken.value == null ? 'Not available' : `${formatCount(spoken.value)} ${label}`}`
    : undefined;

  return (
    <div ref={reveal.ref}>
      <div
        ref={box}
        className="relative w-full touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        style={{ height }}
        role="slider"
        aria-label={`${label} over time`}
        aria-valuemin={0}
        aria-valuemax={points.length - 1}
        aria-valuenow={active ?? points.length - 1}
        aria-valuetext={spokenPoint}
        tabIndex={0}
        {...handlers}
      >
        {width > 0 && points.length > 1 && (
          <svg width={width} height={height} aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <motion.rect
                  x={0}
                  y={0}
                  height={height}
                  initial={reveal.animate ? { width: 0 } : false}
                  animate={{ width: reveal.shown ? width : 0 }}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                />
              </clipPath>
            </defs>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={PAD.left + innerWidth}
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
            {monthLabels.map((i) => (
              <text
                key={points[i].date}
                x={x(i)}
                y={height - 6}
                textAnchor="middle"
                className={CAPTION}
                fill="currentColor"
              >
                {formatMonth(points[i].date)}
              </text>
            ))}
            <g clipPath={`url(#${clipId})`}>
              {area && <path d={area} fill={color} opacity={0.1} />}
              <path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>
            {last?.value != null && (
              <motion.g
                initial={reveal.animate ? { opacity: 0 } : false}
                animate={{ opacity: reveal.shown ? 1 : 0 }}
                transition={{ delay: 1.2, duration: 0.3 }}
              >
                <circle
                  cx={x(lastIndex)}
                  cy={y(last.value)}
                  r={5}
                  fill={color}
                  stroke="white"
                  strokeWidth={2}
                />
                <text
                  x={x(lastIndex) + 10}
                  y={y(last.value)}
                  dy="0.35em"
                  className={LABEL}
                  fill="currentColor"
                >
                  {formatCompact(last.value)}
                </text>
              </motion.g>
            )}
            {activePoint && active != null && (
              <g>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={PAD.top}
                  y2={PAD.top + innerHeight}
                  stroke="var(--text-subtle)"
                  strokeWidth={1}
                />
                {activePoint.value != null && (
                  <circle
                    cx={x(active)}
                    cy={y(activePoint.value)}
                    r={5}
                    fill={color}
                    stroke="white"
                    strokeWidth={2}
                  />
                )}
              </g>
            )}
          </svg>
        )}
        {activePoint && active != null && (
          <ChartTooltip
            x={x(active)}
            width={width}
            title={pointTitle(activePoint.date)}
            value={
              activePoint.value == null
                ? 'Not available'
                : `${formatCount(activePoint.value)} ${label}`
            }
          />
        )}
      </div>
      <table className="sr-only">
        <caption>{label} over time</caption>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}>
              <th scope="row">{pointTitle(point.date)}</th>
              <td>
                {point.value == null
                  ? 'Not available'
                  : formatCount(point.value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** "Week of 7 Dec" */
export function weekTitle(date: string): string {
  return `Week of ${formatShortDay(date)}`;
}
