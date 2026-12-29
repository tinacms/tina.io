import { type MotionValue, motion, useTransform } from 'framer-motion';
import { tinaField } from 'tinacms/dist/react';
import { BAND, DATA } from '@/component/styles/data';
import {
  CAPTION,
  CARD_TITLE,
  LABEL,
  ON_DARK,
  SUB_HEADING,
} from '@/component/styles/typography';
import { BrandLogo, hasLogo } from '@/component/ui/BrandLogo';
import { cn } from '@/lib/utils';
import { formatValue } from '../format';
import { usePlayed } from '../motion/usePlayed';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { ClosingGapData, SceneProps } from '../types';

/** The lines draw flat, hold, then swing to where the year ended. */
const PIVOT_SECONDS = 2.6;
const DRAWN = 0.35;
const TICK = 20;

type Row = NonNullable<ClosingGapData['rows']>[number];

/**
 * Each line starts flat at its first value, then its right end swings to the
 * second, so the reader watches the gap between the top two close.
 */
export const ClosingGap = ({ stat, data }: SceneProps<ClosingGapData>) => {
  const { ref, revealed } = useReveal<HTMLDivElement>();
  const played = usePlayed(revealed, PIVOT_SECONDS, 'easeInOut');
  const closed = useTransform(played, [0.85, 1], [0, 1]);
  const rows = data.rows ?? [];
  const highest = Math.max(
    1,
    ...rows.flatMap((row) => [row.before ?? 0, row.after ?? 0]),
  );
  const top = Math.ceil(highest / TICK) * TICK;
  const y = (value: number) => 100 - (value / top) * 100;
  const chaser = rows.find((row) => row.highlight);
  const leader = rows
    .filter((row) => !row.highlight)
    .sort((a, b) => (b.before ?? 0) - (a.before ?? 0))[0];

  const gap = (key: 'before' | 'after') =>
    chaser && leader ? (leader[key] ?? 0) - (chaser[key] ?? 0) : 0;

  return (
    <section
      className={cn(BAND.night, ON_DARK, 'relative w-full py-16 lg:py-24')}
    >
      <div className="mx-auto grid max-w-[90rem] items-center gap-12 px-4 md:px-12 xl:grid-cols-[3fr_2fr] xl:gap-20">
        <figure className="order-2 flex flex-col gap-6 xl:order-1">
          <figcaption
            className={SUB_HEADING}
            data-tina-field={tinaField(data as never, 'takeaway')}
          >
            {data.takeaway}
          </figcaption>
          <div
            ref={ref}
            className="relative ml-24 mr-40 h-[26rem] border-x border-white/30 md:ml-28 md:mr-52 lg:h-[34rem]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
            >
              {rows.map((row) => (
                <Line key={row.label} row={row} y={y} played={played} />
              ))}
            </svg>
            {rows.map((row) => (
              <Ends
                key={row.label}
                row={row}
                y={y}
                played={played}
                unit={data.unit}
              />
            ))}
            {chaser && leader && (
              <>
                <Gap
                  side="left"
                  from={y(leader.before ?? 0)}
                  to={y(chaser.before ?? 0)}
                  points={gap('before')}
                />
                <motion.div
                  style={{ opacity: closed }}
                  className="absolute inset-0"
                >
                  <Gap
                    side="right"
                    from={y(leader.after ?? 0)}
                    to={y(chaser.after ?? 0)}
                    points={gap('after')}
                  />
                </motion.div>
              </>
            )}
            <span
              className={`${LABEL} absolute left-0 top-full w-20 -translate-x-1/2 pt-3 text-center md:w-max`}
            >
              {data.beforeName}
            </span>
            <span
              className={`${LABEL} absolute right-0 top-full w-20 translate-x-1/2 pt-3 text-center md:w-max`}
            >
              {data.afterName}
            </span>
          </div>
        </figure>
        <SceneHeading
          data={stat}
          align="right"
          className="order-1 xl:order-2"
        />
      </div>
      <SceneFootnote
        data={stat}
        className="pt-20"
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

/** Where a line's right end is: at its first value, then its second. */
const useSwing = (row: Row, played: MotionValue<number>) =>
  useTransform(played, [DRAWN, 1], [row.before ?? 0, row.after ?? 0]);

type LineProps = {
  row: Row;
  y: (value: number) => number;
  played: MotionValue<number>;
};

const Line = ({ row, y, played }: LineProps) => {
  const value = useSwing(row, played);
  const right = useTransform(played, [0, DRAWN], [0, 100]);
  const end = useTransform(value, y);
  return (
    <motion.line
      x1="0"
      y1={y(row.before ?? 0)}
      x2={right}
      y2={end}
      strokeWidth={row.highlight ? 10 : 4}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      className={cn(
        row.highlight ? DATA.lead : DATA.context,
        'stroke-current',
        !row.highlight && 'opacity-60',
      )}
    />
  );
};

const Ends = ({ row, y, played, unit }: LineProps & { unit?: string }) => {
  const value = useSwing(row, played);
  const top = useTransform(value, (v) => `${y(v)}%`);
  const shown = useTransform(played, [DRAWN - 0.1, DRAWN], [0, 1]);
  const figure = useTransform(value, (v) => formatValue(Math.round(v), unit));
  const role = row.highlight ? CARD_TITLE : LABEL;
  return (
    <>
      <span
        className="absolute right-full flex -translate-y-1/2 items-center gap-3 whitespace-nowrap pr-4"
        style={{ top: `${y(row.before ?? 0)}%` }}
        data-tina-field={tinaField(row as never, 'label')}
      >
        <Host name={row.label} kind="mark" big={Boolean(row.highlight)} />
        <span className={role}>{formatValue(row.before ?? 0, unit)}</span>
      </span>
      <motion.span
        className="absolute left-full flex -translate-y-1/2 items-center gap-3 whitespace-nowrap pl-4"
        style={{ top, opacity: shown }}
      >
        <motion.span className={role}>{figure}</motion.span>
        <Host name={row.label} big={Boolean(row.highlight)} />
      </motion.span>
    </>
  );
};

/** The host's logo, or its name when it's a group like “Others”. */
const Host = ({
  name,
  kind,
  big,
}: {
  name?: string;
  kind?: 'mark' | 'wordmark';
  big: boolean;
}) =>
  hasLogo(name) ? (
    <BrandLogo
      name={name ?? ''}
      kind={kind}
      onDark
      className={cn(
        'moving:animate-float',
        kind === 'mark' ? 'h-4 md:h-6' : big ? 'h-7 md:h-12' : 'h-5 md:h-7',
      )}
    />
  ) : (
    <span className={CAPTION}>{name}</span>
  );

/** A bracket between two lines, with how far apart they are. */
const Gap = ({
  side,
  from,
  to,
  points,
}: {
  side: 'left' | 'right';
  from: number;
  to: number;
  points: number;
}) => (
  <span
    className={cn(
      'absolute flex w-16 items-center sm:w-24 border-white/60 lg:w-32',
      side === 'left'
        ? 'left-3 border-l-2 pl-2 lg:left-8 lg:pl-3'
        : 'right-3 justify-end border-r-2 pr-2 text-right lg:right-8 lg:pr-3',
    )}
    style={{ top: `${from + 3}%`, height: `${to - from - 6}%` }}
  >
    <span className={LABEL}>
      {points}
      <span className="sr-only sm:not-sr-only"> points apart</span>
    </span>
  </span>
);
