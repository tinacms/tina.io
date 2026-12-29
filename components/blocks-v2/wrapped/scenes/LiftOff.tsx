import { tinaField } from 'tinacms/dist/react';
import { BAND, DATA } from '@/component/styles/data';
import { CARD_TITLE, LABEL } from '@/component/styles/typography';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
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
          <div className="relative flex flex-col items-center gap-3">
            <SceneHeading data={stat} />
            <p
              className="flex items-center gap-2"
              data-tina-field={tinaField(data as never, 'upLabel')}
            >
              <Site colour={DATA.lead} small />
              <span className={LABEL}>
                {up} {data.upLabel}
              </span>
            </p>
          </div>
        </div>
        <div className={cn(BAND.ground, 'relative w-full')}>
          <div className="mx-auto flex max-w-[80rem] flex-wrap items-end justify-center gap-x-16 gap-y-8 px-4 pb-10 pt-6">
            <Grounded
              count={down}
              label={data.downLabel}
              colour={DATA.compare}
              field={tinaField(data as never, 'downLabel')}
            />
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

const Grounded = ({
  count,
  label,
  colour,
  field,
}: {
  count: number;
  label?: string;
  colour: string;
  field?: string;
}) => (
  <div className="flex flex-col items-center gap-3" data-tina-field={field}>
    <ul
      aria-hidden="true"
      className="flex max-w-lg flex-wrap justify-center gap-2"
    >
      {Array.from({ length: count }, (_, i) => `${label}-${i}`).map((id) => (
        <li key={id}>
          <Site colour={colour} />
        </li>
      ))}
    </ul>
    <p className={CARD_TITLE}>
      {count} {label}
    </p>
  </div>
);

/** A website: a little browser window. */
const Site = ({
  colour,
  small = false,
}: {
  colour: string;
  small?: boolean;
}) => (
  <span
    className={cn(
      'block overflow-hidden rounded-md bg-white shadow-md',
      small ? 'h-5 w-7' : 'h-7 w-9 md:h-11 md:w-16',
    )}
  >
    <span className={cn(colour, 'block h-1/3 w-full bg-current')} />
    {!small && (
      <span className="hidden flex-col gap-1 p-1.5 md:flex">
        <span className="block h-1 w-3/4 rounded bg-slate-300" />
        <span className="block h-1 w-1/2 rounded bg-slate-200" />
      </span>
    )}
  </span>
);
