'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import type { BreakdownSlice } from 'utils/stats/types';
import { CAPTION, CARD_TITLE, LABEL } from '@/component/styles/typography';
import { useReveal } from './hooks';

/** Categorical slots, in fixed order. A neutral slice is never one of them. */
const SLOTS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'];

/**
 * Colours for a breakdown's slices: hues in order for the named ones, the
 * neutral for `neutral` ("Other", or "No AI app").
 */
export function sliceColors(
  slices: BreakdownSlice[],
  neutral: string[] = ['other'],
): string[] {
  let slot = 0;
  return slices.map((slice) =>
    neutral.includes(slice.id)
      ? 'var(--chart-other)'
      : (SLOTS[slot++] ?? 'var(--chart-other)'),
  );
}

/**
 * Parts of a whole as ranked horizontal bars, biggest first, with "Other"
 * last in the neutral. Bars are scaled to the biggest part.
 */
export function RankedBars({
  slices,
  color = 'var(--chart-1)',
}: {
  slices: BreakdownSlice[];
  color?: string;
}) {
  const reveal = useReveal<HTMLUListElement>();
  const max = Math.max(1, ...slices.map((s) => s.share));
  return (
    <ul ref={reveal.ref} className="flex flex-col gap-3">
      {slices.map((slice, i) => (
        <li
          key={slice.id}
          className="grid grid-cols-[minmax(6rem,9rem)_1fr_3rem] items-center gap-3"
        >
          <span className={`truncate ${LABEL}`}>{slice.label}</span>
          <span className="h-3 w-full">
            <motion.span
              className="block h-3 rounded-r-[4px]"
              style={{
                background: slice.id === 'other' ? 'var(--chart-other)' : color,
              }}
              initial={reveal.animate ? { width: 0 } : false}
              animate={{
                width: reveal.shown ? `${(slice.share / max) * 100}%` : 0,
              }}
              transition={{
                duration: 0.8,
                delay: i * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          </span>
          <span className={`text-right tabular-nums ${LABEL}`}>
            {slice.share}%
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A whole as one bar split into parts, with a legend underneath that names
 * every part and its share. Hovering a part lifts it.
 */
export function SplitBar({
  slices,
  neutral,
}: {
  slices: BreakdownSlice[];
  neutral?: string[];
}) {
  const reveal = useReveal<HTMLDivElement>();
  const colors = sliceColors(slices, neutral);
  const [active, setActive] = useState<string | null>(null);
  return (
    <div ref={reveal.ref} className="flex flex-col gap-4">
      <div className="flex h-6 w-full gap-[2px]" aria-hidden="true">
        {slices.map((slice, i) => (
          <motion.span
            key={slice.id}
            className="block h-full first:rounded-l-[4px] last:rounded-r-[4px]"
            style={{ background: colors[i] }}
            initial={reveal.animate ? { flexGrow: 0 } : false}
            animate={{
              flexGrow: reveal.shown ? slice.share : 0,
              opacity: active == null || active === slice.id ? 1 : 0.4,
            }}
            transition={{
              flexGrow: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.15 },
            }}
            onPointerEnter={() => setActive(slice.id)}
            onPointerLeave={() => setActive(null)}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-2">
        {slices.map((slice, i) => (
          <li
            key={slice.id}
            className="flex items-center gap-2"
            onPointerEnter={() => setActive(slice.id)}
            onPointerLeave={() => setActive(null)}
          >
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-[3px]"
              style={{ background: colors[i] }}
            />
            <span className={`flex-1 ${LABEL}`}>{slice.label}</span>
            <span className={`tabular-nums ${LABEL}`}>{slice.share}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One share as a ring that fills to it, the percentage in the middle. */
export function Ring({
  share,
  label,
  color = 'var(--chart-1)',
  size = 132,
}: {
  share: number;
  /** Read after the percentage: "of live sites run on TinaCloud". */
  label: string;
  color?: string;
  size?: number;
}) {
  const reveal = useReveal<HTMLDivElement>();
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <div
      ref={reveal.ref}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        role="img"
        aria-label={`${share}% ${label}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--chart-band)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reveal.animate ? { strokeDashoffset: circumference } : false}
          animate={{
            strokeDashoffset: reveal.shown
              ? circumference * (1 - share / 100)
              : circumference,
          }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center tabular-nums ${CARD_TITLE}`}
      >
        {share}%
      </span>
    </div>
  );
}

/** A dash and a reason, where a chart has nothing it may show. */
export function ChartUnavailable() {
  return (
    <p className={CAPTION}>
      Not available right now. It comes back when the source answers.
    </p>
  );
}
