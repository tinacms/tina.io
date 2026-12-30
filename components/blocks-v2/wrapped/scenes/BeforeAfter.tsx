import { type MotionValue, motion, useTransform } from 'framer-motion';
import { tinaField } from 'tinacms/dist/react';
import { BAND, DATA } from '@/component/styles/data';
import {
  CAPTION,
  CARD_TITLE,
  LABEL,
  ON_DARK,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { BrandLogo, hasLogo } from '@/component/ui/BrandLogo';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { usePlayed } from '../motion/usePlayed';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { BeforeAfterData, SceneProps } from '../types';

const PLAY_SECONDS = 2.4;
/** The second bar matches the first until here, then moves to its own value. */
const WAITS = 0.3;
/** The longest bar's share of the row. The rest is for its number. */
const LONGEST = 72;

type Row = NonNullable<BeforeAfterData['rows']>[number];

/**
 * Two bars for each name, one above the other. The second starts at the first
 * one's length, so the reader sees which way it went and how far.
 */
export const BeforeAfter = ({ stat, data }: SceneProps<BeforeAfterData>) => {
  const { ref, revealed } = useReveal<HTMLDListElement>();
  const played = usePlayed(revealed, PLAY_SECONDS, 'easeInOut');
  const rows = data.rows ?? [];
  const highest = Math.max(
    1,
    ...rows.flatMap((row) => [row.before ?? 0, row.after ?? 0]),
  );

  return (
    <section
      className={cn(BAND.night, ON_DARK, 'relative w-full py-16 lg:py-24')}
    >
      <div className="mx-auto grid max-w-[90rem] items-center gap-12 px-4 md:px-12 xl:grid-cols-[3fr_2fr] xl:gap-20">
        <figure className="order-2 flex flex-col gap-8 xl:order-1">
          <figcaption
            className={SUB_HEADING}
            data-tina-field={tinaField(data as never, 'takeaway')}
          >
            {data.takeaway}
          </figcaption>
          <dl ref={ref} className="flex flex-col gap-8">
            {rows.map((row) => (
              <Host
                key={row.label}
                row={row}
                beforeName={data.beforeName}
                afterName={data.afterName}
                unit={data.unit}
                highest={highest}
                played={played}
              />
            ))}
          </dl>
        </figure>
        <SceneHeading
          data={stat}
          align="right"
          className="order-1 xl:order-2"
        />
      </div>
      <SceneFootnote
        data={stat}
        className="pt-16"
        table={{
          name: data.takeaway,
          unit: data.unit,
          headings: ['Host', data.beforeName, data.afterName],
          rows: rows.map((row) => [row.label, row.before, row.after]),
        }}
      />
    </section>
  );
};

type HostProps = {
  row: Row;
  beforeName?: string;
  afterName?: string;
  unit?: string;
  highest: number;
  played: MotionValue<number>;
};

const Host = ({
  row,
  beforeName,
  afterName,
  unit,
  highest,
  played,
}: HostProps) => {
  const { label = '', before = 0, after = 0, highlight } = row;
  const value = useTransform(played, [WAITS, 1], [before, after]);
  const across = (amount: number) => `${(amount / highest) * LONGEST}%`;
  const width = useTransform(value, across);
  const figure = useTransform(value, (now) =>
    formatValue(Math.round(now), unit),
  );
  const arrived = useTransform(played, [0.9, 1], [0, 1]);

  return (
    <div className="grid items-center gap-x-6 gap-y-3 md:grid-cols-[9rem_minmax(0,1fr)]">
      <dt data-tina-field={tinaField(row as never, 'label')}>
        {hasLogo(label) ? (
          <BrandLogo
            name={label}
            onDark
            className={highlight ? 'h-8 md:h-11' : 'h-5 md:h-6'}
          />
        ) : (
          <span className={LABEL}>{label}</span>
        )}
      </dt>
      <dd className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5">
        <span className={`${CAPTION} whitespace-nowrap`}>{beforeName}</span>
        <span className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              DATA.context,
              'h-3 shrink-0 rounded-r bg-current opacity-50',
            )}
            style={{ width: across(before) }}
          />
          <span className={LABEL}>{formatValue(before, unit)}</span>
        </span>
        <span className={`${CAPTION} whitespace-nowrap`}>{afterName}</span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <motion.span
            aria-hidden="true"
            className={cn(
              highlight ? DATA.lead : DATA.context,
              'shrink-0 rounded-r bg-current',
              highlight ? 'h-9' : 'h-6',
            )}
            style={{ width }}
          />
          <motion.span className={highlight ? CARD_TITLE : LABEL}>
            {figure}
          </motion.span>
          {highlight && (
            <motion.span
              className={`${SURFACE.brandSolid} shrink-0 rounded-full px-3 py-0.5`}
              style={{ opacity: arrived }}
            >
              <span className={LABEL}>
                <span aria-hidden="true">{after < before ? '⬇️' : '⬆️'}</span>{' '}
                {after < before ? 'down' : 'up'}{' '}
                {formatValue(Math.abs(after - before), unit)}
              </span>
            </motion.span>
          )}
        </span>
      </dd>
    </div>
  );
};
