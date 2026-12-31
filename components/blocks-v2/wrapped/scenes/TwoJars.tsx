import { type ReactNode, useCallback, useRef } from 'react';
import { tinaField } from 'tinacms/dist/react';
import {
  BODY_SMALL,
  CARD_TITLE,
  LABEL,
  SUB_HEADING,
} from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../format';
import type { LlamaColour } from '../herd/formations';
import { type BuildScenes, HerdCanvas } from '../herd/HerdCanvas';
import { POUR_AND_SETTLE_SECONDS, pour } from '../herd/pour';
import { usePlayed } from '../motion/usePlayed';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { SceneProps, TwoJarsData } from '../types';

/** How full the fuller jar gets. */
const FULL = 0.9;
/** The glass's inside corners, in pixels: its rounding less its border. */
const CORNER = 36;

/** Two jars the same size, and llamas poured into both at the same speed. */
export const TwoJars = ({ stat, data }: SceneProps<TwoJarsData>) => {
  const { ref, revealed } = useReveal<HTMLDivElement>();
  const poured = usePlayed(revealed, POUR_AND_SETTLE_SECONDS);
  const beforeJar = useRef<HTMLDivElement>(null);
  const afterJar = useRef<HTMLDivElement>(null);
  const { before = 0, after = 0 } = data;
  const perLlama = data.perLlama || 100;

  const build = useCallback<BuildScenes>(
    ({ boxOf }) => {
      const jar = (
        count: number,
        element: HTMLElement | null,
        colour: LlamaColour,
        side: 1 | -1,
      ) => {
        const llamas = pour({
          count: Math.round(count / perLlama),
          fullAt: Math.max(before, after) / perLlama,
          fill: FULL,
          colour,
          cup: boxOf(element),
          corner: CORNER,
          side,
        });
        return (position: number) => {
          llamas.playTo(position);
          // The glass around the llamas rocks with them.
          const glass = element?.nextElementSibling as HTMLElement | null;
          glass?.style.setProperty('rotate', `${llamas.tilt()}rad`);
          return llamas.poses();
        };
      };
      const jars = [
        jar(before, beforeJar.current, '--data-compare', -1),
        jar(after, afterJar.current, '--data-lead', 1),
      ];
      return (position) => jars.flatMap((play) => play(position));
    },
    [before, after, perLlama],
  );

  return (
    <section className="relative w-full overflow-hidden py-16 lg:py-24">
      <div
        ref={ref}
        className="relative mx-auto grid max-w-[90rem] grid-cols-2 items-end gap-x-6 gap-y-10 px-4 md:px-12 lg:grid-cols-[1fr_1.4fr_1fr]"
      >
        {/* Reaches above the jars, where the llamas pour from. */}
        <HerdCanvas
          position={poured}
          build={build}
          className="-top-16 h-[calc(100%+4rem)] lg:-top-24 lg:h-[calc(100%+6rem)]"
        />
        <div className="relative col-span-2 self-center lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <SceneHeading data={stat} />
          {data.takeaway && (
            <p
              className={`${SUB_HEADING} pt-8 text-center`}
              data-tina-field={tinaField(data as never, 'takeaway')}
            >
              {data.takeaway}
            </p>
          )}
          <p className={`${BODY_SMALL} pt-4 text-center`}>
            One llama is {formatValue(perLlama)} {data.what}.
          </p>
        </div>
        <Jar
          jarRef={beforeJar}
          name={data.beforeName}
          count={before}
          what={data.what}
          second={data.secondBefore}
          secondWhat={data.secondWhat}
          className="lg:col-start-1 lg:row-start-1"
        />
        <Jar
          jarRef={afterJar}
          name={data.afterName}
          count={after}
          what={data.what}
          second={data.secondAfter}
          secondWhat={data.secondWhat}
          className="lg:col-start-3 lg:row-start-1"
        >
          <span
            className="absolute inset-x-0 border-t-2 border-dashed border-slate-900"
            style={{ bottom: percentOf(before * FULL, after) }}
          >
            <span className="absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-0.5">
              <span className={LABEL}>{data.beforeName}</span>
            </span>
          </span>
        </Jar>
      </div>
      <SceneFootnote data={stat} className="pt-12" />
    </section>
  );
};

const Jar = ({
  jarRef,
  name,
  count,
  what,
  second,
  secondWhat,
  className,
  children,
}: {
  jarRef: React.RefObject<HTMLDivElement>;
  name?: string;
  count?: number;
  what?: string;
  second?: number;
  secondWhat?: string;
  className?: string;
  children?: ReactNode;
}) => (
  <div className={cn('relative flex flex-col gap-4', className)}>
    <div className="relative px-1 pb-1">
      {/* The jar's inside. It stays upright, so it can be measured. */}
      <div ref={jarRef} className="h-80 lg:h-[28rem]" />
      <div className="absolute inset-0 origin-[50%_calc(100%-4px)] overflow-hidden rounded-b-[2.5rem] border-x-4 border-b-4 border-slate-300">
        {children}
      </div>
    </div>
    <div className="flex flex-col items-center gap-1 text-center">
      <span className={LABEL}>{name}</span>
      <span className={CARD_TITLE}>
        {formatValue(count ?? 0)} {what}
      </span>
      {second != null && (
        <span className={BODY_SMALL}>
          {formatValue(second)} {secondWhat}
        </span>
      )}
    </div>
  </div>
);
