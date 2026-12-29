import { type MotionStyle, type MotionValue, motion } from 'framer-motion';
import type { RefObject } from 'react';
import type { PageBlocksWrappedHeroFirstStat } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { CAPTION, LABEL, SUB_HEADING } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../format';
import { SceneHeading } from './SceneHeading';

/** Space between months, in pixels. The labels and the llamas both use it. */
export const MONTH_GAP = { phone: 3, desktop: 10 };
const GAP = 'gap-[3px] md:gap-2.5';

type MonthPlotProps = {
  data: PageBlocksWrappedHeroFirstStat;
  /** Where the herd stands once it's sorted. */
  plotRef: RefObject<HTMLDivElement>;
  /** 0 until the herd is in its months, then 1. */
  landed: MotionValue<number>;
  headingStyle: MotionStyle;
};

/** The words around the herd: the heading, the months and their values. */
export const MonthPlot = ({
  data,
  plotRef,
  landed,
  headingStyle,
}: MonthPlotProps) => {
  const months = data.months ?? [];
  const busiest = Math.max(1, ...months.map((month) => month.perDay ?? 0));

  return (
    <>
      <motion.div style={headingStyle} className="relative px-4">
        <SceneHeading
          data={data}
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
          data-tina-field={tinaField(data, 'takeaway')}
        >
          {data.takeaway}
        </p>
        {/* Room above the busiest month for its value. */}
        <div className="min-h-0 flex-1 pt-8">
          <div ref={plotRef} className={cn('flex h-full items-end', GAP)}>
            {months.map((month, i) => (
              <div
                key={month.label}
                className="relative h-full min-w-0 basis-0"
                style={{ flexGrow: month.days }}
                data-tina-field={tinaField(month, 'perDay')}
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
        <div className={cn('flex', GAP)} aria-hidden="true">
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
      </motion.div>
    </>
  );
};
