import {
  animate,
  type MotionValue,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { type PointerEvent, useRef, useState } from 'react';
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
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import { formatHour, formatValue, parseNumbers } from '../format';
import { usePlayed } from '../motion/usePlayed';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { SceneProps, WeekData } from '../types';

const HOURS = 24;
const SWEEP_SECONDS = 5;
/** How far the busiest hour rises, in rows. Over 1 overlaps the day above. */
const RISE = 1.9;
/** How the line follows the pointer. */
const GLIDE = { type: 'spring', stiffness: 260, damping: 34 } as const;
const CLOCK = [3, 6, 9, 12, 15, 18, 21];

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Seven days, midnight to midnight, each a ridge as high as it was busy. */
export const Week = ({ stat, data }: SceneProps<WeekData>) => {
  const { ref, revealed } = useReveal<HTMLDivElement>(0.4);
  const swept = usePlayed(revealed, SWEEP_SECONDS, 'easeInOut');
  const plot = useRef<HTMLDivElement>(null);
  const days = (data.days ?? []).map((day) => ({
    ...day,
    values: parseNumbers(day.hours),
    source: day,
  }));
  const total = Math.max(1, sum(days.flatMap((day) => day.values)));
  const busiest = Math.max(1, ...days.flatMap((day) => day.values));
  const byHour = Array.from({ length: HOURS }, (_, hour) =>
    sum(days.map((day) => day.values[hour] ?? 0)),
  );
  const peak = byHour.indexOf(Math.max(...byHour));
  /** Where the line rests, and where it is now, in % of the day. */
  const rest = ((peak + 0.5) / HOURS) * 100;
  const at = useMotionValue(rest);
  const pillShift = useTransform(at, (value) => `${-value}%`);
  const across = useTransform(at, (value) => `${value}%`);
  const [hour, setHour] = useState(peak);
  const [isResting, setIsResting] = useState(true);
  const moving = useMotionAllowed();

  const glideTo = (target: number) => {
    if (moving) {
      animate(at, target, GLIDE);
    } else {
      at.set(target);
    }
  };
  useMotionValueEvent(at, 'change', (value) =>
    setHour(
      Math.min(HOURS - 1, Math.max(0, Math.floor((value / 100) * HOURS))),
    ),
  );
  // The line rides the edge that uncovers the week, then glides to the peak.
  useMotionValueEvent(swept, 'change', (value) => {
    setIsResting(value >= 1);
    if (value >= 1) {
      glideTo(rest);
    } else {
      at.stop();
      at.set(value * 100);
    }
  });
  const uncovered = useTransform(
    swept,
    (value) => `inset(-100% ${(1 - value) * 100}% 0% 0%)`,
  );

  const readHour = (event: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (box && swept.get() >= 1) {
      const share = (event.clientX - box.left) / box.width;
      setIsResting(false);
      glideTo(Math.min(1, Math.max(0, share)) * 100);
    }
  };
  const letGo = () => {
    if (swept.get() >= 1) {
      setIsResting(true);
      glideTo(rest);
    }
  };

  return (
    <section
      className={cn(
        BAND.daylight,
        'relative w-full overflow-hidden pt-16 lg:pt-24',
      )}
    >
      <div className="mx-auto flex max-w-[80rem] flex-col items-center justify-center gap-6 px-4 pb-10 md:flex-row md:gap-16">
        <SceneHeading data={stat} />
        <TinaClip clip="weekend" className="h-48 w-52 lg:h-72 lg:w-80" />
      </div>
      <figure className="flex w-full flex-col gap-24 md:gap-32">
        <figcaption
          className={`${SUB_HEADING} px-4 text-center`}
          data-tina-field={tinaField(data as never, 'takeaway')}
        >
          {data.takeaway}
        </figcaption>
        <div
          ref={ref}
          className="touch-pan-y"
          onPointerDown={readHour}
          onPointerMove={readHour}
          onPointerLeave={letGo}
        >
          <div ref={plot} className="relative">
            {days.map((day) => (
              <Ridge
                key={day.label}
                day={day}
                busiest={busiest}
                share={Math.round((sum(day.values) / total) * 100)}
                uncovered={uncovered}
              />
            ))}
            <motion.div
              className="pointer-events-none absolute inset-x-0 -top-12 bottom-0 md:-top-20"
              style={{ x: across }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 -translate-x-1/2 border-l-2 border-slate-900"
              />
              <motion.span
                className={`${SURFACE.brandSolid} absolute bottom-full left-0 min-w-20 whitespace-nowrap rounded-full px-3 py-1 text-center`}
                style={{ x: pillShift }}
              >
                <span className={LABEL}>
                  {isResting
                    ? `Busiest hour: ${formatHour(peak)}`
                    : formatHour(hour)}
                </span>
              </motion.span>
            </motion.div>
          </div>
          <div className="relative h-8" aria-hidden="true">
            {CLOCK.map((time) => (
              <span
                key={time}
                className={cn(
                  CAPTION,
                  'absolute top-2 -translate-x-1/2 whitespace-nowrap',
                  time % 6 !== 0 && 'hidden sm:block',
                )}
                style={{ left: `${(time / HOURS) * 100}%` }}
              >
                {time === 12 ? 'Noon' : formatHour(time)}
              </span>
            ))}
          </div>
        </div>
      </figure>
      <SceneFootnote
        data={stat}
        className="py-12"
        table={{
          name: data.takeaway,
          unit: '%',
          headings: ['Day', 'Share of the week'],
          rows: days.map((day) => [
            day.label,
            Math.round((sum(day.values) / total) * 100),
          ]),
        }}
      />
    </section>
  );
};

const Ridge = ({
  day,
  busiest,
  share,
  uncovered,
}: {
  day: { label?: string; weekend?: boolean; values: number[]; source: object };
  busiest: number;
  share: number;
  uncovered: MotionValue<string>;
}) => {
  const x = (hour: number) => ((hour + 0.5) / HOURS) * 100;
  const y = (value: number) => 100 - (value / busiest) * RISE * 100;
  // Smooth between hours, passing through every one of them.
  const ridge = day.values
    .map((value, hour) => {
      if (!hour) {
        return `L0 ${y(value)}L${x(0)} ${y(value)}`;
      }
      const middle = (x(hour - 1) + x(hour)) / 2;
      return `C${middle} ${y(day.values[hour - 1])} ${middle} ${y(value)} ${x(hour)} ${y(value)}`;
    })
    .join('');
  const end = y(day.values[HOURS - 1] ?? 0);

  return (
    <div
      className="relative h-14 md:h-20"
      data-tina-field={tinaField(day.source as never, 'hours')}
    >
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={cn(
          day.weekend ? DATA.compare : DATA.lead,
          'absolute inset-0 size-full overflow-visible',
        )}
        style={{ clipPath: uncovered }}
      >
        <path
          d={`M0 100${ridge}L100 ${end}L100 100Z`}
          className="fill-current stroke-white"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>
      <span className="absolute bottom-6 left-3 flex gap-2 md:bottom-9 md:left-10">
        <span className={LABEL}>{day.label}</span>
        <span className={LABEL}>{formatValue(share, '%')}</span>
      </span>
    </div>
  );
};
