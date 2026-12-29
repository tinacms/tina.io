import { motion } from 'framer-motion';
import { type MouseEvent, useId, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { FOCUS_RING_PEER } from '@/component/styles/buttons';
import { BAND, DATA } from '@/component/styles/data';
import {
  CAPTION,
  CARD_TITLE,
  LABEL,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { BrandLogo } from '@/component/ui/BrandLogo';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { formatValue, parseNumbers } from '../format';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { ClimbData, SceneProps } from '../types';

const TICK = 10;
/** Room above the highest point for the llama to stand in. */
const HEADROOM = 12;
/** The bubble of an app everyone uses, and the smallest that fits a logo. */
const WHOLE_BUBBLE = 10;
const SMALLEST_BUBBLE = 2.75;
const HOP = { type: 'spring', stiffness: 170, damping: 20 } as const;

/** One line through the year. Pick a month to see what it was made of. */
export const Climb = ({ stat, data }: SceneProps<ClimbData>) => {
  const group = useId();
  const points = data.points ?? [];
  const last = Math.max(0, points.length - 1);
  const [picked, setPicked] = useState(last);
  const highest = Math.max(1, ...points.map((point) => point.value ?? 0));
  const top = Math.ceil((highest + HEADROOM) / TICK) * TICK;
  const ticks = Array.from({ length: top / TICK }, (_, i) => i * TICK);

  // Every point is in the middle of its month's column.
  const x = (index: number) => ((index + 0.5) / points.length) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const line = points
    .map((point, i) => `${i ? 'L' : 'M'}${x(i)} ${y(point.value ?? 0)}`)
    .join('');
  const chosen = points[picked];

  /** A label gives its radio focus, and the browser scrolls to the radio. */
  const pickWithoutScrolling = (
    event: MouseEvent<HTMLLabelElement>,
    index: number,
  ) => {
    const radio = event.currentTarget.control;
    if (event.target !== radio) {
      event.preventDefault();
      radio?.focus({ preventScroll: true });
      setPicked(index);
    }
  };
  const apps = (data.apps ?? []).map((app) => ({
    app: app.app ?? '',
    shares: parseNumbers(app.shares),
    source: app,
  }));
  const used = apps
    .filter(({ shares }) => shares[picked])
    .sort((a, b) => b.shares[picked] - a.shares[picked]);

  return (
    <section
      className={cn(
        BAND.dawn,
        'relative w-full overflow-hidden pt-16 lg:pt-20',
      )}
    >
      <div className="mx-auto grid max-w-[90rem] gap-x-16 gap-y-10 px-4 md:px-12 xl:grid-cols-[34rem_minmax(0,1fr)]">
        <SceneHeading data={stat} align="left" />
        <div className="flex flex-col gap-4">
          <h3
            className={CARD_TITLE}
            data-tina-field={tinaField(data as never, 'appsTitle')}
          >
            {data.appsTitle}
          </h3>
          <p className={SUB_HEADING} aria-live="polite">
            {chosen?.name}
            <span className="sr-only">
              :{' '}
              {used
                .map(({ app, shares }) => `${app} ${shares[picked]}%`)
                .join(', ')}
            </span>
          </p>
          <ul
            aria-hidden="true"
            className="flex h-36 items-center gap-4 [--bubble:0.6] md:gap-6 lg:h-40 lg:[--bubble:0.7] lg:[@media(min-height:54rem)]:h-52 lg:[@media(min-height:54rem)]:[--bubble:1]"
          >
            {apps.map((app, i) => (
              <AppBubble
                key={app.app}
                name={app.app}
                share={app.shares[picked] ?? 0}
                field={tinaField(app.source as never, 'shares')}
                turn={i}
              />
            ))}
          </ul>
        </div>
      </div>

      <fieldset className="relative mx-auto mt-4 w-full max-w-[90rem] px-2 md:px-12">
        <legend className={`${LABEL} w-full pb-4 text-center`}>
          {data.pickPrompt}
        </legend>
        {/* Short enough that the apps stay on screen while you pick a month. */}
        <div className="relative flex h-80 lg:h-[clamp(15rem,38svh,26rem)]">
          {/* A whole column is the button, so it's easy to hit. */}
          {points.map((point, i) => (
            <label
              key={point.label}
              className="group relative flex min-w-0 flex-1 cursor-pointer items-end justify-center"
              onClick={(event) => pickWithoutScrolling(event, i)}
            >
              <input
                type="radio"
                name={group}
                checked={i === picked}
                onChange={() => setPicked(i)}
                aria-label={`${point.name}: ${formatValue(point.value ?? 0, data.unit)}`}
                className="peer sr-only top-1/2"
              />
              <span
                aria-hidden="true"
                className="absolute inset-x-0.5 inset-y-0 rounded-2xl transition-colors duration-300 group-hover:bg-white/40 peer-checked:bg-white/80"
              />
              <span
                className={cn(
                  FOCUS_RING_PEER,
                  'relative mb-2 flex min-h-9 w-[calc(100%-0.5rem)] max-w-24 items-center justify-center rounded-full transition-colors duration-300',
                  i === picked && SURFACE.brandSolid,
                )}
              >
                <span className={i === picked ? LABEL : CAPTION}>
                  {point.label}
                </span>
              </span>
            </label>
          ))}

          <div className="pointer-events-none absolute inset-x-0 bottom-14 top-0">
            {ticks.map((tick) => (
              <span
                key={tick}
                aria-hidden="true"
                className="absolute inset-x-0 border-t border-dashed border-orange-300"
                style={{ top: `${y(tick)}%` }}
              />
            ))}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className={`${DATA.lead} absolute inset-0 size-full overflow-visible`}
            >
              <path
                d={`${line}L${x(last)} 100L${x(0)} 100Z`}
                className="fill-current opacity-20"
              />
              <path
                d={line}
                fill="none"
                strokeWidth="6"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="stroke-current"
              />
            </svg>
            {points.map((point, i) => (
              <span
                key={point.label}
                className="absolute size-0"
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
                <span
                  className={cn(
                    LABEL,
                    'absolute bottom-3 -translate-x-1/2 transition-opacity duration-300',
                    // The llama is standing there.
                    i === picked && 'opacity-0',
                    // On a phone she's wide enough to cover her neighbours' numbers too.
                    Math.abs(i - picked) === 1 && 'max-md:opacity-0',
                  )}
                >
                  {formatValue(point.value ?? 0, data.unit)}
                </span>
              </span>
            ))}
            <motion.div
              className="absolute size-0"
              initial={false}
              animate={{
                left: `${x(picked)}%`,
                top: `${y(chosen?.value ?? 0)}%`,
              }}
              transition={HOP}
            >
              <TinaClip
                clip="pronk"
                className="absolute bottom-1 left-0 h-20 w-20 -translate-x-1/2 md:h-32 md:w-32"
              />
              <span
                className={`${SURFACE.brandSolid} absolute left-0 top-3 -translate-x-1/2 rounded-full px-3 py-0.5`}
              >
                <span className={LABEL}>
                  {formatValue(chosen?.value ?? 0, data.unit)}
                </span>
              </span>
            </motion.div>
          </div>
        </div>
      </fieldset>

      <SceneFootnote
        data={stat}
        className="pb-12 pt-8"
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
  const size = WHOLE_BUBBLE * Math.sqrt(share / 100);
  const across = `max(${SMALLEST_BUBBLE}rem, ${size}rem * var(--bubble))`;
  return (
    <li
      data-tina-field={field}
      className={cn(
        'flex shrink-0 flex-col items-center gap-2 transition-all duration-500',
        !share && '-ml-4 w-0 scale-0 opacity-0 md:-ml-6',
      )}
    >
      <span
        className="flex items-center justify-center rounded-full bg-white shadow-lg transition-all duration-500 moving:animate-float"
        style={{
          width: across,
          height: across,
          animationDelay: `-${turn * 1.7}s`,
        }}
      >
        <BrandLogo name={name} kind="mark" decorative className="h-1/2" />
      </span>
      <span className={`${LABEL} whitespace-nowrap text-center`}>
        {name}
        <span className="block">{formatValue(share, '%')}</span>
      </span>
    </li>
  );
};
