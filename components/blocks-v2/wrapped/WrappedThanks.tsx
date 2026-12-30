import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';
import type { PageBlocksWrappedThanks } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import { BAND } from '@/component/styles/data';
import {
  BODY,
  BODY_SMALL,
  CAPTION,
  CARD_TITLE,
  ON_DARK,
  STAT,
  SUB_HEADING,
} from '@/component/styles/typography';
import { LinkButton } from '@/component/ui/Button';
import { cn } from '@/lib/utils';
import { formatValue } from './format';
import { offstage } from './herd/formations';
import { type BuildScenes, HerdCanvas } from './herd/HerdCanvas';
import { type HerdShape, standingAs } from './herd/shapes';
import { useReveal } from './motion/useReveal';
import { useTour } from './motion/useTour';

/** As many as at the top of the page, where each one is a hundred commits. */
const LLAMAS = 3756;
const STOP_MS = 3600;
const REGROUP_SECONDS = 1.5;
const COUNT_SECONDS = 1;

/**
 * The last screen. The herd runs in, then regroups for each total while the
 * number counts to it. With motion off the first total stays and the others
 * are listed under it.
 */
export const WrappedThanks = ({ data }: { data: PageBlocksWrappedThanks }) => {
  const { ref: section, revealed } = useReveal<HTMLElement>(0.3);
  const pen = useRef<HTMLDivElement>(null);
  const totals = data.totals ?? [];
  const { active, moving } = useTour(section, totals.length, STOP_MS);
  const [first, ...others] = totals;
  const shown = moving ? totals[active] : first;
  const value = shown?.value ?? 0;

  // Always climbs, so the herd goes on from the last shape to the first.
  const steps = useRef({ active: 0, taken: 0 });
  const position = useMotionValue(1);
  const count = useMotionValue(value);
  const number = useTransform(count, (at) => formatValue(Math.round(at)));

  useEffect(() => {
    const { active: previous, taken } = steps.current;
    const ahead =
      (active - previous + totals.length) % Math.max(1, totals.length);
    steps.current = { active, taken: taken + ahead };
    if (!moving) {
      position.set(1);
      return;
    }
    if (!revealed) {
      position.set(0);
      return;
    }
    const controls = animate(position, 1 + steps.current.taken, {
      duration: REGROUP_SECONDS,
      ease: 'linear',
    });
    return () => controls.stop();
  }, [active, moving, revealed, totals.length, position]);

  useEffect(() => {
    if (!moving) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, {
      duration: COUNT_SECONDS,
      ease: 'easeInOut',
    });
    return () => controls.stop();
  }, [value, moving, count]);

  // The editor hands over a new list on every render, so compare its words.
  const shapes = totals.map(({ shape }) => shape ?? 'llama').join();
  const build = useCallback<BuildScenes>(
    ({ box, boxOf, llama, fontFamily }) => {
      const stands = shapes.split(',').map((shape, i) => ({
        llamas: standingAs(shape as HerdShape, LLAMAS, boxOf(pen.current), {
          llama,
          fontFamily,
        }),
        rests: i === 0,
      }));
      return [{ llamas: offstage(stands[0].llamas, box) }, ...stands];
    },
    [shapes],
  );

  return (
    <section
      ref={section}
      className={cn(
        BAND.night,
        ON_DARK,
        'relative flex min-h-[100svh] w-full items-center overflow-hidden pb-20 pt-16 lg:pb-16 lg:pt-28',
      )}
    >
      <HerdCanvas position={position} build={build} loopFrom={1} />
      <div className="relative mx-auto grid w-full max-w-[90rem] items-center gap-x-12 gap-y-8 px-4 md:px-12 lg:grid-cols-2">
        <h2 className="flex flex-col gap-2 lg:self-end">
          <span className="sr-only">
            {data.opening}{' '}
            {totals
              .map((total) => `${formatValue(total.value ?? 0)} ${total.what}`)
              .join(', ')}
          </span>
          <span
            aria-hidden="true"
            className={CARD_TITLE}
            data-tina-field={tinaField(data, 'opening')}
          >
            {data.opening}
          </span>
          <span
            aria-hidden="true"
            data-nosnippet
            className={`${STAT} flex flex-col`}
            data-tina-field={shown && tinaField(shown, 'value')}
          >
            <motion.span className="tabular-nums">{number}</motion.span>
            <span className="grid overflow-hidden pb-[0.25em]">
              <AnimatePresence initial={false}>
                <motion.span
                  key={shown?.what}
                  className="col-start-1 row-start-1"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                >
                  {shown?.what}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          {!moving && (
            <span aria-hidden="true" className={SUB_HEADING}>
              {others
                .map(
                  // No-break spaces keep a total and its dot on one line.
                  (total) =>
                    `${formatValue(total.value ?? 0)}\u00a0${total.what}`,
                )
                .join('\u00a0· ')}
            </span>
          )}
        </h2>
        <div
          ref={pen}
          aria-hidden="true"
          className="h-72 sm:h-96 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[min(40rem,72svh)]"
        />
        <div className="flex flex-col items-start gap-6 lg:self-start">
          <p
            className={`${BODY} max-w-lg`}
            data-tina-field={tinaField(data, 'message')}
          >
            {data.message}
          </p>
          <div className="flex flex-col items-start gap-3">
            {data.linkText && (
              <LinkButton
                link={data.linkUrl}
                data-tina-field={tinaField(data, 'linkText')}
              >
                {data.linkText}
              </LinkButton>
            )}
            <p
              className={`${BODY_SMALL} max-w-md`}
              data-tina-field={tinaField(data, 'linkNote')}
            >
              {data.linkNote}
            </p>
          </div>
          <p
            className={`${CAPTION} max-w-lg`}
            data-tina-field={tinaField(data, 'whoCounted')}
          >
            {data.whoCounted}
          </p>
        </div>
      </div>
    </section>
  );
};
