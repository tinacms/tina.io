import { tinaField } from 'tinacms/dist/react';
import { BAND, DATA } from '@/component/styles/data';
import {
  BODY,
  CARD_TITLE,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { skySpots } from '../geometry';
import { seeded } from '../herd/formations';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { LiftOffData, SceneProps } from '../types';

const LIFT_STAGGER_MS = 14;

/** 100 sites. The ones on TinaCloud take off; the rest stay on the ground. */
export const LiftOff = ({ stat, data }: SceneProps<LiftOffData>) => {
  const { ref, revealed } = useReveal<HTMLDivElement>(0.4);
  const { up = 0, down = 0 } = data;
  const wide = skySpots(up, { width: 58, from: 24, to: 80 }, 0.62);
  const narrow = skySpots(up, { width: 100, from: 26, to: 72 }, 2);

  return (
    <section className="relative w-full">
      <div className={cn(BAND.sky, 'relative w-full')}>
        <div
          ref={ref}
          className="relative mx-auto flex min-h-[52rem] max-w-[100rem] items-center justify-center overflow-hidden px-4"
        >
          <ul aria-hidden="true">
            {wide.map((spot, i) => (
              <li
                key={`site-${spot.x}-${spot.y}`}
                className="absolute left-(--narrow-x) top-(--narrow-y) -translate-x-1/2 -translate-y-1/2 md:left-(--wide-x) md:top-(--wide-y)"
                style={
                  {
                    '--wide-x': `${spot.x}%`,
                    '--wide-y': `${spot.y}%`,
                    '--narrow-x': `${narrow[i].x}%`,
                    '--narrow-y': `${narrow[i].y}%`,
                  } as React.CSSProperties
                }
              >
                <span
                  className={cn(
                    'block transition-transform duration-[1800ms] ease-out',
                    !revealed && 'translate-y-[56rem] transition-none',
                  )}
                  style={{ transitionDelay: `${i * LIFT_STAGGER_MS}ms` }}
                >
                  <span
                    className="block moving:animate-float"
                    style={{
                      animationDelay: `-${(seeded(i, 13) * 10).toFixed(1)}s`,
                    }}
                  >
                    <Site colour={DATA.lead} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <SceneHeading
            data={stat}
            className="relative md:max-w-sm lg:max-w-none"
          />
        </div>
        <div className={cn(BAND.ground, 'relative w-full')}>
          <div className="mx-auto flex max-w-[80rem] flex-wrap items-end justify-center gap-x-16 gap-y-8 px-4 pb-10 pt-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <ul
                aria-hidden="true"
                className="flex max-w-lg flex-wrap justify-center gap-2"
              >
                {Array.from({ length: down }, (_, i) => `grounded-${i}`).map(
                  (id) => (
                    <li key={id}>
                      <Site colour={DATA.compare} />
                    </li>
                  ),
                )}
              </ul>
              <p
                className={CARD_TITLE}
                data-tina-field={tinaField(data as never, 'downLabel')}
              >
                {formatValue(down, '%')} {data.downLabel}{' '}
                {data.downSticker && (
                  <span
                    className={cn(
                      SURFACE.sticker,
                      'inline-flex -rotate-3 items-center rounded-full px-4 py-1 transition-transform md:pt-0.5 [transition-delay:1700ms] duration-500 ease-[cubic-bezier(0.34,2.2,0.64,1)]',
                      !revealed && 'scale-0 transition-none',
                    )}
                    data-tina-field={tinaField(data as never, 'downSticker')}
                  >
                    <span className={SUB_HEADING}>{data.downSticker}</span>
                  </span>
                )}
              </p>
              <p
                className={BODY}
                data-tina-field={tinaField(data as never, 'downNote')}
              >
                {data.downNote}
              </p>
            </div>
            <TinaClip
              clip="wave"
              className="h-40 w-36 md:-mt-24 lg:h-52 lg:w-48"
            />
          </div>
        </div>
      </div>
      <SceneFootnote data={stat} className="py-12" />
    </section>
  );
};

/** A website: a little browser window. */
const Site = ({ colour }: { colour: string }) => (
  <span className="block h-7 w-9 overflow-hidden rounded-md bg-white shadow-md md:h-11 md:w-16">
    <span className={cn(colour, 'block h-1/3 w-full bg-current')} />
    <span className="hidden flex-col gap-1 p-1.5 md:flex">
      <span className="block h-1 w-3/4 rounded bg-slate-300" />
      <span className="block h-1 w-1/2 rounded bg-slate-200" />
    </span>
  </span>
);
