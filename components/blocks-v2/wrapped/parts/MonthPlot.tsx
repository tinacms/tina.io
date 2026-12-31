import { type MotionValue, motion } from 'framer-motion';
import type { RefObject } from 'react';
import type { PageBlocksWrappedHeroFirstStat } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { DATA } from '@/component/styles/data';
import {
  BODY,
  CAPTION,
  CARD_TITLE,
  LABEL,
  SECTION_TITLE,
  STAT,
  SUB_HEADING,
} from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../format';
import { extremes } from '../herd/formations';

/** Space between months, in pixels. The labels and the llamas both use it. */
export const MONTH_GAP = { phone: 3, desktop: 10 };
const GAP = 'gap-[3px] md:gap-2.5';

type MonthPlotProps = {
  data: PageBlocksWrappedHeroFirstStat;
  /** Where the herd stands once it's sorted. */
  plotRef: RefObject<HTMLDivElement>;
  /** 0 until the herd is in its months, then 1. */
  landed: MotionValue<number>;
  /**
   * The llamas spell the number, then make room for the months. Without
   * motion both sets of words stay on the page, one above the other.
   */
  moving: boolean;
  numberShown: MotionValue<number>;
};

/** The words around the herd: the total, then the quietest and busiest months. */
export const MonthPlot = ({
  data,
  plotRef,
  landed,
  moving,
  numberShown,
}: MonthPlotProps) => {
  const months = (data.months ?? []).map((month) => ({
    ...month,
    days: month.days ?? 0,
    perDay: month.perDay ?? 0,
    source: month,
  }));
  const { quietest, busiest } = extremes(months);
  const low = months[quietest]?.perDay ?? 0;
  const high = Math.max(1, months[busiest]?.perDay ?? 0);

  return (
    <>
      <motion.div
        style={{ opacity: moving ? numberShown : 1 }}
        className={cn(
          'flex flex-col items-center gap-3 px-4 text-center',
          moving ? 'absolute inset-x-0 top-[56%]' : 'relative',
        )}
      >
        <h2 className="flex flex-col items-center gap-2">
          <span
            className={moving ? 'sr-only' : STAT}
            data-tina-field={tinaField(data, 'stat')}
          >
            {data.stat}
          </span>{' '}
          <span
            className={`${CARD_TITLE} max-w-2xl`}
            data-tina-field={tinaField(data, 'meaning')}
          >
            {data.meaning}
          </span>
        </h2>
        <p
          className={`${BODY} max-w-xl`}
          data-tina-field={tinaField(data, 'detail')}
        >
          {data.detail}
        </p>
      </motion.div>

      <motion.div
        style={{ opacity: landed }}
        className="relative mx-auto flex min-h-0 w-full max-w-[90rem] flex-1 flex-col gap-3 px-4 md:px-12"
      >
        <p
          // The site's menu button covers the edge of a phone screen.
          className={`${CARD_TITLE} px-10 text-center md:px-0`}
          data-tina-field={tinaField(data, 'takeaway')}
        >
          {data.takeaway}
        </p>
        <dl className="mx-auto flex w-full max-w-4xl justify-between gap-4 md:justify-around">
          <Extreme
            colour={DATA.compare}
            value={low}
            text={data.quietest}
            field={tinaField(data, 'quietest')}
          />
          <Extreme
            colour={DATA.lead}
            value={high}
            text={data.busiest}
            field={tinaField(data, 'busiest')}
          />
        </dl>
        {/* Room above the busiest month for its value. */}
        <div className="relative min-h-64 flex-1 still:min-h-96">
          <div
            ref={plotRef}
            className={cn(
              'absolute inset-x-0 bottom-0 top-8 flex items-end',
              GAP,
            )}
          >
            {months.map((month, i) => (
              <div
                key={month.label}
                className="relative h-full min-w-0 basis-0"
                style={{ flexGrow: month.days }}
                data-tina-field={tinaField(month.source, 'perDay')}
              >
                {(i === quietest || i === busiest) && (
                  <span
                    className={cn(
                      LABEL,
                      'absolute left-1/2 -translate-x-1/2 whitespace-nowrap pb-1',
                    )}
                    style={{ bottom: percentOf(month.perDay, high) }}
                  >
                    {formatValue(month.perDay)}
                  </span>
                )}
              </div>
            ))}
            {/* The quietest month's height, carried across to compare with. */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 border-t-2 border-dashed border-slate-900"
              style={{ bottom: percentOf(low, high) }}
            />
          </div>
        </div>
        <div className={cn('flex', GAP)} aria-hidden="true">
          {months.map((month, i) => {
            const named = i === quietest || i === busiest;
            return (
              <span
                key={month.label}
                className={cn(
                  named ? LABEL : CAPTION,
                  'flex min-w-0 basis-0 justify-center overflow-visible',
                  i % 2 === 1 && !named && 'invisible sm:visible',
                )}
                style={{ flexGrow: month.days }}
              >
                {month.label}
              </span>
            );
          })}
        </div>
      </motion.div>
    </>
  );
};

/** One end of the year: a llama in the month's colour, its number, its name. */
const Extreme = ({
  colour,
  value,
  text,
  field,
}: {
  colour: string;
  value: number;
  text?: string | null;
  field?: string;
}) => (
  <div className="flex flex-col-reverse gap-1" data-tina-field={field}>
    <dt className={SUB_HEADING}>{text}</dt>
    <dd className="flex items-end gap-2">
      <span
        aria-hidden="true"
        className={cn(colour, 'crowd-llama [--grown:0.6] md:[--grown:0.55]')}
      />
      <span className={SECTION_TITLE}>{formatValue(value)}</span>
    </dd>
  </div>
);
