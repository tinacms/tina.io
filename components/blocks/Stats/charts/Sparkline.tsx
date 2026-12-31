'use client';

import { motion } from 'framer-motion';
import type { SeriesPoint } from 'utils/stats/types';
import { useElementWidth, useReveal } from './hooks';

/**
 * A small trend line under a figure: no axes, just the shape of the last 30
 * days and a dot on today. The figure above carries the number.
 */
export function Sparkline({
  points,
  color,
  height = 44,
}: {
  points: SeriesPoint[];
  color: string;
  height?: number;
}) {
  const [box, width] = useElementWidth<HTMLDivElement>();
  const reveal = useReveal<HTMLDivElement>();
  const values = points.map((p) => p.value ?? 0);
  const max = Math.max(1, ...values);
  const pad = 6;
  const step = points.length > 1 ? (width - pad * 2) / (points.length - 1) : 0;
  const x = (i: number) => pad + i * step;
  const y = (v: number) => pad + (height - pad * 2) * (1 - v / max);
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('');
  const area = `${line}L${x(values.length - 1)},${height}L${x(0)},${height}Z`;
  const last = values.length - 1;

  return (
    <div ref={reveal.ref} aria-hidden="true">
      <div ref={box} className="w-full" style={{ height }}>
        {width > 0 && points.length > 1 && (
          <svg width={width} height={height} aria-hidden="true">
            <path d={area} fill={color} opacity={0.1} />
            <motion.path
              d={line}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={reveal.animate ? { pathLength: 0 } : false}
              animate={{ pathLength: reveal.shown ? 1 : 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            />
            <circle
              cx={x(last)}
              cy={y(values[last])}
              r={4}
              fill={color}
              stroke="white"
              strokeWidth={2}
            />
          </svg>
        )}
      </div>
    </div>
  );
}
