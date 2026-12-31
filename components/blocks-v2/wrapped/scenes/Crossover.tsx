import {
  type MotionValue,
  motion,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { type PointerEvent, useId, useMemo, useRef, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { DATA } from '@/component/styles/data';
import {
  CAPTION,
  CARD_TITLE,
  LABEL,
  SURFACE,
} from '@/component/styles/typography';
import { BrandLogo } from '@/component/ui/BrandLogo';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { useSelfPlay } from '../motion/useSelfPlay';
import { NextCue, type Rest } from '../parts/NextCue';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { CrossoverData, SceneProps } from '../types';

const DRAW_SECONDS = 6.5;
/** The lines are finished this far through. The rest is a pause. */
const ARRIVED = 0.92;
const TICK = 20;
/** Room above the highest point for the rocket to fly in. */
const HEADROOM = 20;
/** The two labels stay this far apart, in % of the plot, even when the lines cross. */
const LABEL_GAP = 15;

type Key = 'value' | 'compareValue';

/** Two lines through the year, one overtaking the other. */
export const Crossover = ({ stat, data }: SceneProps<CrossoverData>) => {
  const track = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const clipId = useId();
  const played = useSelfPlay(track, DRAW_SECONDS);
  const rests = useMemo<Rest[]>(() => [{ from: 0, to: 1, played }], [played]);
  const points = data.points ?? [];
  const last = Math.max(1, points.length - 1);
  const [reached, setReached] = useState(last);
  const [pointed, setPointed] = useState<number | null>(null);
  const highest = Math.max(
    1,
    ...points.flatMap((point) => [point.value ?? 0, point.compareValue ?? 0]),
  );
  const top = Math.ceil((highest + HEADROOM) / TICK) * TICK;
  const ticks = Array.from({ length: top / TICK + 1 }, (_, i) => i * TICK);

  const at = useTransform(played, [0, ARRIVED], [0, last]);
  useMotionValueEvent(at, 'change', (value) =>
    setReached(Math.floor(value + 0.02)),
  );
  const drawn = useTransform(at, (value) => (value / last) * 100);

  const x = (index: number) => (index / last) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const path = (key: Key) =>
    points
      .map((point, i) => `${i ? 'L' : 'M'}${x(i)} ${y(point[key] ?? 0)}`)
      .join('');
  const heightAt = (key: Key) => (position: number) => {
    const index = Math.min(Math.floor(position), last - 1);
    const from = points[index]?.[key] ?? 0;
    const to = points[index + 1]?.[key] ?? from;
    return y(from + (to - from) * (position - index));
  };
  /** Where a line's label goes: beside its tip, unless the other one is there. */
  const labelAt = (key: Key) => (position: number) => {
    const own = heightAt(key)(position);
    const other = heightAt(key === 'value' ? 'compareValue' : 'value')(
      position,
    );
    const isAbove = own === other ? key === 'value' : own < other;
    const push = Math.max(0, LABEL_GAP - Math.abs(own - other)) / 2;
    return own + (isAbove ? -push : push);
  };

  const readMonth = (event: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (box && reached >= last) {
      const across = (event.clientX - box.left) / box.width;
      setPointed(Math.min(last, Math.max(0, Math.round(across * last))));
    }
  };
  const read = pointed === null ? null : points[pointed];

  return (
    <section className="relative">
      <div ref={track} className="pin-track">
        <div className="pin-stage flex flex-col gap-4 bg-white">
          <SceneHeading data={stat} className="relative z-10 px-4" />
          <div
            className="mx-auto flex min-h-0 w-full max-w-[90rem] flex-1 flex-col pl-14 pr-28 pt-16 md:pl-24 md:pr-72 md:pt-10"
            onPointerMove={readMonth}
            onPointerLeave={() => setPointed(null)}
          >
            <div ref={plot} className="relative min-h-0 flex-1">
              {ticks.map((tick) => (
                <span
                  key={tick}
                  aria-hidden="true"
                  className={cn(
                    DATA.rule,
                    'absolute inset-x-0 border-t border-current',
                  )}
                  style={{ top: `${y(tick)}%` }}
                >
                  <span
                    className={`${CAPTION} absolute right-full -translate-y-1/2 pr-3`}
                  >
                    {formatValue(tick, data.unit)}
                  </span>
                </span>
              ))}
              {data.events?.map((event, i) => {
                const index = points.findIndex(
                  ({ label }) => label === event.at,
                );
                // Neighbouring events face away from each other.
                const facesLeft = i % 2 === 0;
                return (
                  index >= 0 && (
                    <div
                      key={event.text}
                      className={cn(
                        'absolute inset-y-0 flex w-28 items-end border-dashed border-slate-400 pb-2 transition-opacity duration-500 md:w-60',
                        facesLeft
                          ? '-translate-x-full justify-end border-r pr-3 text-right'
                          : 'border-l pl-3',
                        index > reached && 'opacity-0',
                      )}
                      style={{ left: `${x(index)}%` }}
                      data-tina-field={tinaField(event as never, 'text')}
                    >
                      <span className={`${LABEL} hidden lg:inline`}>
                        {event.text}
                      </span>
                    </div>
                  )
                );
              })}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full overflow-visible"
              >
                <clipPath id={clipId}>
                  <motion.rect x="0" y="-10" height="120" width={drawn} />
                </clipPath>
                <g
                  clipPath={`url(#${clipId})`}
                  fill="none"
                  strokeWidth="6"
                  strokeLinejoin="round"
                >
                  <path
                    d={path('compareValue')}
                    vectorEffect="non-scaling-stroke"
                    className={`${DATA.compare} stroke-current`}
                  />
                  <path
                    d={path('value')}
                    vectorEffect="non-scaling-stroke"
                    className={`${DATA.lead} stroke-current`}
                  />
                </g>
              </svg>

              <Start
                name={data.leadName}
                top={y(points[0]?.value ?? 0)}
                value={formatValue(points[0]?.value ?? 0, data.unit)}
                rises={(points[1]?.value ?? 0) > (points[0]?.value ?? 0)}
              />
              <Start
                name={data.compareName}
                top={y(points[0]?.compareValue ?? 0)}
                value={formatValue(points[0]?.compareValue ?? 0, data.unit)}
                rises={
                  (points[1]?.compareValue ?? 0) >
                  (points[0]?.compareValue ?? 0)
                }
              />

              <Tip
                at={at}
                last={last}
                heightAt={heightAt('compareValue')}
                labelAt={labelAt('compareValue')}
                name={data.compareName}
                colour={DATA.compare}
                value={formatValue(
                  points[Math.min(reached, last)]?.compareValue ?? 0,
                  data.unit,
                )}
              />
              <Tip
                at={at}
                last={last}
                heightAt={heightAt('value')}
                labelAt={labelAt('value')}
                name={data.leadName}
                colour={DATA.lead}
                value={formatValue(
                  points[Math.min(reached, last)]?.value ?? 0,
                  data.unit,
                )}
              >
                <TinaClip
                  clip="rocket"
                  className="absolute bottom-3 left-0 h-28 w-28 -translate-x-[65%] md:[@media(min-height:50rem)]:h-48 md:[@media(min-height:50rem)]:w-48"
                />
              </Tip>

              {read && (
                <div
                  className="pointer-events-none absolute inset-y-0 border-l-2 border-slate-900"
                  style={{ left: `${x(pointed ?? 0)}%` }}
                >
                  <span
                    className={`${SURFACE.neutralSolid} absolute left-0 top-0 flex -translate-x-1/2 -translate-y-full flex-col whitespace-nowrap rounded-lg px-3 py-2`}
                  >
                    <span className={LABEL}>{read.label}</span>
                    <span className={CAPTION}>
                      {data.leadName} {formatValue(read.value ?? 0, data.unit)}
                    </span>
                    <span className={CAPTION}>
                      {data.compareName}{' '}
                      {formatValue(read.compareValue ?? 0, data.unit)}
                    </span>
                  </span>
                </div>
              )}
            </div>
            <div className="relative h-8" aria-hidden="true">
              {points.map((point, i) => (
                <span
                  key={point.label}
                  className={cn(
                    CAPTION,
                    'absolute top-2 -translate-x-1/2',
                    // Every other label on phones, always keeping the last.
                    (last - i) % 2 === 1 && 'hidden sm:block',
                  )}
                  style={{ left: `${x(i)}%` }}
                  data-tina-field={tinaField(point as never, 'value')}
                >
                  {point.label}
                </span>
              ))}
            </div>
          </div>
          <NextCue track={track} rests={rests} />
        </div>
      </div>
      <SceneFootnote
        data={stat}
        className="py-12"
        table={{
          name: data.takeaway,
          unit: data.unit,
          headings: ['Month', data.leadName, data.compareName],
          rows: points.map((p) => [p.label, p.value, p.compareValue]),
        }}
      />
    </section>
  );
};

/** What a line starts at, on the side the line doesn't go. */
const Start = ({
  name,
  top,
  value,
  rises,
}: {
  name?: string;
  top: number;
  value: string;
  rises: boolean;
}) => (
  <span
    className={cn(
      'absolute left-2 flex items-center gap-2',
      rises ? 'pt-3' : '-translate-y-full pb-3',
    )}
    style={{ top: `${top}%` }}
  >
    <BrandLogo name={name ?? ''} kind="mark" className="h-5" />
    <span className={LABEL}>{value}</span>
  </span>
);

/** The moving end of a line, with its logo and its value right now. */
const Tip = ({
  at,
  last,
  heightAt,
  labelAt,
  name,
  colour,
  value,
  children,
}: {
  at: MotionValue<number>;
  last: number;
  heightAt: (position: number) => number;
  labelAt: (position: number) => number;
  name?: string;
  colour: string;
  value: string;
  children?: React.ReactNode;
}) => {
  const left = useTransform(at, (position) => `${(position / last) * 100}%`);
  const top = useTransform(at, (position) => `${heightAt(position)}%`);
  const labelTop = useTransform(at, (position) => `${labelAt(position)}%`);
  return (
    <>
      <motion.div className="absolute z-10 size-0" style={{ left, top }}>
        {children}
        <span
          aria-hidden="true"
          className={cn(
            colour,
            'absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-4 ring-white',
          )}
        />
      </motion.div>
      <motion.div
        className="absolute z-10 size-0"
        style={{ left, top: labelTop }}
      >
        <span className="absolute left-4 flex -translate-y-1/2 flex-col gap-1 md:left-8 md:flex-row md:items-center md:gap-4">
          <span className={CARD_TITLE}>{value}</span>
          <BrandLogo name={name ?? ''} className="h-4 md:h-7" />
        </span>
      </motion.div>
    </>
  );
};
