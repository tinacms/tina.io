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
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { PINNED, useSceneProgress } from '../motion/useSceneProgress';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { ClimbData, SceneProps } from '../types';

/** The rocket has arrived this far through the scroll, then the scene holds. */
const ARRIVED = 0.85;
const TICK = 10;
/** The cruising part of the rocket clip, without its launch pad. */
const CRUISING = [3.8, 5.4] as const;
const ROCKET_VIEW = '-60 -160 280 330';

/** One line from edge to edge. Tina rides the tip as the reader scrolls. */
export const Climb = ({ stat, data }: SceneProps<ClimbData>) => {
  const track = useRef<HTMLDivElement>(null);
  const clipId = useId();
  const progress = useSceneProgress(track, PINNED);
  const points = data.points ?? [];
  const last = Math.max(1, points.length - 1);
  const [reached, setReached] = useState(last);
  const top =
    Math.ceil(Math.max(1, ...points.map((p) => p.value ?? 0)) / TICK) * TICK;

  const at = useTransform(progress, [0, ARRIVED], [0, last]);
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
  const appsShown = useTransform(at, [last * 0.88, last * 0.98], [0, 1]);

  const line = points
    .map((point, i) => `${i ? 'L' : 'M'}${x(i)} ${y(point.value ?? 0)}`)
    .join('');
  const ticks = Array.from({ length: top / TICK }, (_, i) => (i + 1) * TICK);
  const current = points[Math.min(reached, last)];

  return (
    <section className="relative">
      <div ref={track} className="pin-track">
        <div className={cn(BAND.dawn, 'pin-stage flex flex-col pb-6')}>
          <div className="relative mx-auto w-full max-w-[90rem] px-4 md:px-12">
            <SceneHeading data={stat} align="left" className="lg:w-[34rem]" />
            <motion.div
              style={{ opacity: appsShown }}
              className="absolute left-1/2 top-4 hidden w-[24rem] xl:block"
            >
              <Apps data={data} />
            </motion.div>
          </div>
          <div className="relative z-10 mt-20 min-h-0 flex-1 lg:mt-0">
            {/* The plot stops short of the right edge, to leave Tina room. */}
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
                  clip="rocket"
                  between={CRUISING}
                  crop={ROCKET_VIEW}
                  className="absolute bottom-0 left-0 h-28 w-24 -rotate-6 overflow-hidden md:h-56 md:w-48"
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
        <div className="px-4 pt-8 md:px-12 xl:hidden">
          <Apps data={data} />
        </div>
        <SceneFootnote
          data={stat}
          className="pb-12 pt-6"
          table={{
            name: data.takeaway,
            unit: data.unit,
            headings: ['Month', 'Share'],
            rows: points.map((point) => [point.label, point.value]),
          }}
        />
      </div>
    </section>
  );
};

const APP_COLOURS = [DATA.lead, DATA.compare, DATA.context];

/** Which apps the share is made of, at the start and at the end. */
const Apps = ({ data }: { data: ClimbData }) => (
  <div className="flex flex-col gap-3">
    <h3
      className={SUB_HEADING}
      data-tina-field={tinaField(data as never, 'appsTitle')}
    >
      {data.appsTitle}
    </h3>
    {(['before', 'after'] as const).map((when) => {
      const used = (data.apps ?? [])
        .map((app, i) => ({ ...app, colour: APP_COLOURS[i], source: app }))
        .filter((app) => app[when]);
      return (
        <div key={when} className="flex flex-col gap-1">
          <span className={LABEL}>
            {when === 'before' ? data.beforeName : data.afterName}
          </span>
          <div aria-hidden="true" className="flex h-5 gap-0.5">
            {used.map((app) => (
              <span
                key={app.app}
                className={cn(app.colour, 'rounded-sm bg-current')}
                style={{ flexGrow: app[when] }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-4">
            {used.map((app) => (
              <li
                key={app.app}
                className="flex items-center gap-1.5"
                data-tina-field={tinaField(app.source as never, when)}
              >
                <span
                  aria-hidden="true"
                  className={cn(app.colour, 'size-2 rounded-full bg-current')}
                />
                <span className={CAPTION}>
                  {app.app} {formatValue(app[when] ?? 0, '%')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    })}
  </div>
);
