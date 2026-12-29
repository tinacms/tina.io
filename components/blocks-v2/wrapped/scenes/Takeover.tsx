import { motion, useMotionValueEvent, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { DATA } from '@/component/styles/data';
import {
  CARD_TITLE,
  LABEL,
  ON_DARK,
  SECTION_TITLE,
  SUB_HEADING,
} from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import {
  THROUGH_THE_MIDDLE,
  useSceneProgress,
} from '../motion/useSceneProgress';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { SceneProps, TakeoverData } from '../types';

/** How far below mid-screen the colour has already poured, as a share. */
const POURS_AHEAD = 0.32;

/** A smooth edge down the page that passes through every month's value. */
const edge = (shares: number[]) =>
  `${shares
    .map((share, i) => {
      const y = i + 0.5;
      if (!i) {
        return `L${share} 0L${share} ${y}`;
      }
      return `C${shares[i - 1]} ${y - 0.5} ${share} ${y - 0.5} ${share} ${y}`;
    })
    .join('')}L${shares[shares.length - 1]} ${shares.length}`;

/**
 * The page is 100% wide and a year tall. Scrolling down moves through the
 * months while one side takes the screen from the other.
 */
export const Takeover = ({ stat, data }: SceneProps<TakeoverData>) => {
  const river = useRef<HTMLDivElement>(null);
  const progress = useSceneProgress(river, THROUGH_THE_MIDDLE);
  const reading = useSceneProgress(river, THROUGH_THE_MIDDLE, 1, true);
  const points = data.points ?? [];
  const last = Math.max(0, points.length - 1);
  const [month, setMonth] = useState(last);
  useMotionValueEvent(reading, 'change', (value) =>
    setMonth(Math.min(last, Math.floor(value * points.length))),
  );
  const poured = useTransform(progress, (value) =>
    value >= 1
      ? 'inset(0% 0% 0% 0%)'
      : `inset(0% 0% ${Math.max(0, 1 - value - POURS_AHEAD) * 100}% 0%)`,
  );

  const lead = points.map((point) => point.value ?? 0);
  const compare = points.map((point) => 100 - (point.compareValue ?? 0));
  const now = points[month];

  return (
    <section className="relative w-full pt-16 lg:pt-24">
      <div className="flex flex-col items-center gap-6 px-4 pb-12 text-center">
        <SceneHeading data={stat} />
        <p
          className={SUB_HEADING}
          data-tina-field={tinaField(data as never, 'takeaway')}
        >
          {data.takeaway}
        </p>
      </div>
      <div ref={river} className="relative bg-white">
        <motion.svg
          aria-hidden="true"
          viewBox={`0 0 100 ${Math.max(1, points.length)}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          style={{ clipPath: poured }}
        >
          <path
            d={`M0 0${edge(lead)}L0 ${points.length}Z`}
            className={`${DATA.leadArea} fill-current`}
          />
          <path
            d={`M100 0${edge(compare)}L100 ${points.length}Z`}
            className={`${DATA.compareArea} fill-current`}
          />
        </motion.svg>

        <div className="pointer-events-none absolute inset-x-0 bottom-16 top-16">
          <div
            className={`${ON_DARK} sticky top-1/2 flex h-0 items-center justify-between px-3 md:px-10`}
          >
            <Side
              name={data.leadName}
              value={formatValue(now?.value ?? 0, data.unit)}
            />
            <Side
              name={data.compareName}
              value={formatValue(now?.compareValue ?? 0, data.unit)}
              right
            />
          </div>
        </div>

        <ol className="relative">
          {points.map((point, i) => {
            const event = data.events?.find(({ at }) => at === point.label);
            const middle = (lead[i] + compare[i]) / 2;
            return (
              <li key={point.label} className="relative h-28 lg:h-36">
                <span
                  className={cn(
                    'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300',
                    i === month && 'scale-125',
                  )}
                  style={{ left: `${middle}%` }}
                  data-tina-field={tinaField(point as never, 'value')}
                >
                  <span className={LABEL}>{point.label}</span>
                  <span className="sr-only">
                    : {data.leadName} {formatValue(point.value ?? 0, data.unit)}
                    , {data.compareName}{' '}
                    {formatValue(point.compareValue ?? 0, data.unit)}
                  </span>
                </span>
                {event && (
                  <span
                    className={`${ON_DARK} absolute inset-y-0 left-0 flex items-center justify-end pr-4 text-right md:pr-10`}
                    style={{ width: `${lead[i]}%` }}
                    data-tina-field={tinaField(event as never, 'text')}
                  >
                    <span className={`${LABEL} w-24 md:hidden`}>
                      {event.text}
                    </span>
                    <span className={`${CARD_TITLE} hidden w-80 md:block`}>
                      {event.text}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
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

const Side = ({
  name,
  value,
  right = false,
}: {
  name?: string;
  value: string;
  right?: boolean;
}) => (
  <span
    aria-hidden="true"
    className={cn('flex flex-col', right && 'items-end text-right')}
  >
    <span className={`${CARD_TITLE} md:hidden`}>{value}</span>
    <span className={`${SECTION_TITLE} hidden md:block`}>{value}</span>
    <span className={LABEL}>{name}</span>
  </span>
);
