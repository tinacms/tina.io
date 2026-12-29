import { motion, useTransform } from 'framer-motion';
import { useCallback, useRef } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { CAPTION, LABEL, SUB_HEADING } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { type BuildFormations, DotCanvas } from '../dots/DotCanvas';
import {
  above,
  dotsIn,
  lettering,
  type Month,
  monthPiles,
} from '../dots/formations';
import { formatValue, percentOf } from '../format';
import {
  ENTERING_AND_PINNED,
  useSceneProgress,
} from '../motion/useSceneProgress';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { CommitDotsData, SceneProps } from '../types';

/** Space between months, in pixels. The labels and the dots both use it. */
const GAP = { phone: 3, desktop: 10 };
const DESKTOP = 768;

/** Scroll positions: the number is spelled, held, then breaks into months. */
const SPELLED = 0.34;
const BREAKS = 0.46;
const LANDED = 0.86;

/**
 * Dots rain in and spell the number, then break apart into the months they
 * were made in. Every dot is the same handful of commits the whole way.
 */
export const CommitDots = ({ stat, data }: SceneProps<CommitDotsData>) => {
  const track = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const progress = useSceneProgress(track, ENTERING_AND_PINNED);
  const months = data.months ?? [];
  const perDot = data.perDot || 100;
  const busiest = Math.max(1, ...months.map((month) => month.perDay ?? 0));
  const number = stat.stat ?? '';

  const dots = useTransform(
    progress,
    [0, SPELLED, BREAKS, LANDED],
    [0, 0.5, 0.5, 1],
  );
  const landed = useTransform(progress, [LANDED - 0.12, LANDED], [0, 1]);
  const headingY = useTransform(progress, [BREAKS, 0.66], ['29svh', '0svh']);

  const build = useCallback<BuildFormations>(
    ({ box, boxOf, fontFamily }) => {
      const list: Month[] = (data.months ?? []).map((month) => ({
        days: month.days ?? 0,
        perDay: month.perDay ?? 0,
        highlight: month.highlight,
      }));
      const count = list.reduce((sum, month) => sum + dotsIn(month, perDot), 0);
      const word = lettering(
        number,
        count,
        {
          x: box.width * 0.06,
          y: box.height * 0.14,
          width: box.width * 0.88,
          height: box.height * 0.36,
        },
        fontFamily,
      );
      const gap = box.width < DESKTOP ? GAP.phone : GAP.desktop;
      const piles = monthPiles(list, perDot, gap, boxOf(plot.current));
      return [above(word, box), word, piles];
    },
    [data.months, perDot, number],
  );

  return (
    <section className="relative">
      <div ref={track} className="pin-track">
        <div className="pin-stage flex flex-col gap-2 pb-4">
          <DotCanvas progress={dots} build={build} />
          <motion.div style={{ y: headingY }} className="relative px-4">
            <SceneHeading
              data={stat}
              statStyle={{ opacity: landed }}
              detailStyle={{ opacity: landed }}
            />
          </motion.div>
          <motion.div
            style={{ opacity: landed }}
            className="relative mx-auto flex min-h-0 w-full max-w-[90rem] flex-1 flex-col gap-2 px-4 pt-2 md:px-12"
          >
            <p
              className={`${SUB_HEADING} text-center`}
              data-tina-field={tinaField(data as never, 'takeaway')}
            >
              {data.takeaway}
            </p>
            {/* Room above the busiest month for its value. */}
            <div className="min-h-0 flex-1 pt-8">
              <div
                ref={plot}
                className="flex h-full items-end gap-[3px] md:gap-2.5"
              >
                {months.map((month, i) => (
                  <div
                    key={month.label}
                    className="relative h-full min-w-0 basis-0"
                    style={{ flexGrow: month.days }}
                    data-tina-field={tinaField(month as never, 'perDay')}
                  >
                    {month.highlight && (
                      <span
                        className={cn(
                          LABEL,
                          'absolute whitespace-nowrap pb-2 md:left-1/2 md:-translate-x-1/2',
                          i ? 'left-1/2 -translate-x-1/2' : 'hidden md:block',
                        )}
                        style={{ bottom: percentOf(month.perDay, busiest) }}
                      >
                        {formatValue(month.perDay ?? 0)} a day
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-[3px] md:gap-2.5" aria-hidden="true">
              {months.map((month, i) => (
                <span
                  key={month.label}
                  className={cn(
                    CAPTION,
                    'min-w-0 basis-0 overflow-visible text-center',
                    i % 2 === 1 && 'invisible sm:visible',
                  )}
                  style={{ flexGrow: month.days }}
                >
                  {month.label}
                </span>
              ))}
            </div>
            <p className={`${CAPTION} text-center`}>
              One dot is {formatValue(perDot)} commits.
            </p>
          </motion.div>
        </div>
      </div>
      <SceneFootnote
        data={stat}
        className="py-10"
        table={{
          name: data.takeaway,
          headings: ['Month', 'Commits a day'],
          rows: months.map((month) => [month.label, month.perDay]),
        }}
      />
    </section>
  );
};
