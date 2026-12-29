import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { useId, useRef, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { BAND, DATA } from '@/component/styles/data';
import {
  CAPTION,
  LABEL,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { BrandLogo } from '@/component/ui/BrandLogo';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { formatValue, parseNumbers } from '../format';
import { useSelfPlay } from '../motion/useSelfPlay';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { ClimbData, SceneProps } from '../types';

const CLIMB_SECONDS = 6;
/** The line has reached the end this far through. The rest is a pause. */
const ARRIVED = 0.92;
const TICK = 10;
/** The bubble of an app everyone uses, and the smallest that fits a logo. */
const WHOLE_BUBBLE = 10;
const SMALLEST_BUBBLE = 2.75;

/** One line from edge to edge, and what each month of it was made of. */
export const Climb = ({ stat, data }: SceneProps<ClimbData>) => {
  const track = useRef<HTMLDivElement>(null);
  const clipId = useId();
  const played = useSelfPlay(track, CLIMB_SECONDS);
  const points = data.points ?? [];
  const last = Math.max(1, points.length - 1);
  const [reached, setReached] = useState(last);
  const top =
    Math.ceil(Math.max(1, ...points.map((p) => p.value ?? 0)) / TICK) * TICK;

  const at = useTransform(played, [0, ARRIVED], [0, last]);
  useMotionValueEvent(at, 'change', (value) =>
    setReached(Math.floor(value + 0.02)),
  );

  const x = (index: number) => (index / last) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const heightAt = (position: number) => {
    const index = Math.min(Math.floor(position), last - 1);
    const from = points[index]?.value ?? 0;
    const to = points[index + 1]?.value ?? from;
    return from + (to - from) * (position - index);
  };
  const tipX = useTransform(at, (value) => `${x(value)}%`);
  const tipY = useTransform(at, (value) => `${y(heightAt(value))}%`);
  const drawn = useTransform(at, (value) => x(value));

  const line = points
    .map((point, i) => `${i ? 'L' : 'M'}${x(i)} ${y(point.value ?? 0)}`)
    .join('');
  const ticks = Array.from({ length: top / TICK }, (_, i) => (i + 1) * TICK);
  const current = points[Math.min(reached, last)];
  const apps = (data.apps ?? []).map((app) => ({
    app: app.app ?? '',
    shares: parseNumbers(app.shares),
    source: app,
  }));

  return (
    <section className="relative">
      <div ref={track} className="pin-track">
        <div className={cn(BAND.dawn, 'pin-stage flex flex-col pb-6')}>
          <div className="relative mx-auto flex w-full max-w-[90rem] flex-col gap-4 px-4 md:px-12 lg:flex-row lg:justify-between">
            <SceneHeading data={stat} align="left" className="lg:w-[34rem]" />
            <div className="flex flex-col gap-2 lg:w-[30rem] lg:pt-4">
              <h3
                className={cn(SUB_HEADING, 'hidden lg:block')}
                data-tina-field={tinaField(data as never, 'appsTitle')}
              >
                {data.appsTitle} {current?.label}
              </h3>
              <ul
                aria-hidden="true"
                className="flex h-20 items-center gap-3 [--bubble:0.5] md:gap-5 lg:h-44 lg:[--bubble:1]"
              >
                {apps.map((app, i) => (
                  <AppBubble
                    key={app.app}
                    name={app.app}
                    share={app.shares[Math.min(reached, last)] ?? 0}
                    field={tinaField(app.source as never, 'shares')}
                    turn={i}
                  />
                ))}
              </ul>
            </div>
          </div>
          <div className="relative z-10 mt-8 min-h-0 flex-1 lg:mt-6">
            {/* The plot stops short of the right edge, for the llama. */}
            <div className="absolute inset-y-0 left-0 right-28 md:right-56">
              {ticks.map((tick) => (
                <span
                  key={tick}
                  aria-hidden="true"
                  className="absolute left-0 w-screen border-t border-dashed border-orange-300"
                  style={{ top: `${y(tick)}%` }}
                >
                  <span className={`${CAPTION} absolute bottom-0 left-2`}>
                    {formatValue(tick, data.unit)}
                  </span>
                </span>
              ))}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full overflow-visible"
              >
                <clipPath id={clipId}>
                  <motion.rect x="0" y="-10" height="120" width={drawn} />
                </clipPath>
                <g clipPath={`url(#${clipId})`} className={DATA.lead}>
                  <path
                    d={`${line}L100 100L0 100Z`}
                    className="fill-current opacity-25"
                  />
                  <path
                    d={line}
                    fill="none"
                    strokeWidth="6"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className="stroke-current"
                  />
                </g>
              </svg>
              {points.map((point, i) => (
                <span
                  key={point.label}
                  className={cn(
                    'absolute transition-opacity duration-300',
                    i > reached && 'opacity-0',
                    // Every other value on phones, always keeping the last.
                    (last - i) % 2 === 1 && 'hidden sm:block',
                  )}
                  style={{ left: `${x(i)}%`, top: `${y(point.value ?? 0)}%` }}
                  data-tina-field={tinaField(point as never, 'value')}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      DATA.lead,
                      'absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-4 ring-white',
                    )}
                  />
                  {i > 0 && i < last && (
                    <span
                      className={`${LABEL} absolute bottom-3 right-1 whitespace-nowrap`}
                    >
                      {formatValue(point.value ?? 0, data.unit)}
                    </span>
                  )}
                </span>
              ))}
              <motion.div
                className="absolute size-0"
                style={{ left: tipX, top: tipY }}
              >
                <TinaClip
                  clip="pronk"
                  className="absolute bottom-0 left-0 h-24 w-24 md:h-48 md:w-48"
                />
                <span
                  className={`${SURFACE.brandSolid} absolute left-2 top-2 whitespace-nowrap rounded-full px-3 py-1`}
                >
                  <span className={LABEL}>
                    {current?.label}{' '}
                    {formatValue(current?.value ?? 0, data.unit)}
                  </span>
                </span>
              </motion.div>
            </div>
          </div>
          <div className="relative h-8 border-t-2 border-orange-300">
            <div className="absolute inset-y-0 left-0 right-28 md:right-56">
              {points.map((point, i) => (
                <span
                  key={point.label}
                  className={cn(
                    CAPTION,
                    'absolute top-1',
                    i ? '-translate-x-1/2' : 'pl-2',
                    (last - i) % 2 === 1 && 'hidden sm:block',
                  )}
                  style={{ left: `${x(i)}%` }}
                >
                  {point.label}
                </span>
              ))}
            </div>
          </div>
          <p
            className={`${SUB_HEADING} px-4 pb-2 pt-4 text-center`}
            data-tina-field={tinaField(data as never, 'takeaway')}
          >
            {data.takeaway}
          </p>
        </div>
      </div>
      <div className={BAND.dusk}>
        <SceneFootnote
          data={stat}
          className="pb-12 pt-6"
          table={{
            name: data.takeaway,
            unit: data.unit,
            headings: ['Month', 'In an AI app', ...apps.map((app) => app.app)],
            rows: points.map((point, i) => [
              point.label,
              point.value,
              ...apps.map((app) => app.shares[i] ?? 0),
            ]),
          }}
        />
      </div>
    </section>
  );
};

/** An app's logo in a bubble whose area is its share that month. */
const AppBubble = ({
  name,
  share,
  field,
  turn,
}: {
  name: string;
  share: number;
  field?: string;
  turn: number;
}) => {
  const size = Math.max(SMALLEST_BUBBLE, WHOLE_BUBBLE * Math.sqrt(share / 100));
  return (
    <li
      data-tina-field={field}
      className={cn(
        'flex shrink-0 flex-col items-center gap-1 transition-all duration-500',
        !share && '-ml-3 w-0 scale-0 opacity-0 md:-ml-5',
      )}
    >
      <span
        className="flex items-center justify-center rounded-full bg-white shadow-lg transition-all duration-500 motion-safe:animate-float"
        style={{
          width: `calc(${size}rem * var(--bubble))`,
          height: `calc(${size}rem * var(--bubble))`,
          animationDelay: `-${turn * 1.7}s`,
        }}
      >
        <BrandLogo name={name} kind="mark" decorative className="h-1/2" />
      </span>
      {share > 0 && (
        <span className={`${LABEL} whitespace-nowrap`}>
          <span className="hidden lg:inline">{name} </span>
          {formatValue(share, '%')}
        </span>
      )}
    </li>
  );
};
