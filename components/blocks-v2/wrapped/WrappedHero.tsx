import { animate, useMotionValue, useTransform } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { PageBlocksWrappedHero } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import {
  BODY,
  CAPTION,
  LABEL,
  PAGE_TITLE,
} from '@/component/styles/typography';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import {
  above,
  lettering,
  llamasIn,
  lowestFirst,
  type Month,
  monthPiles,
} from './herd/formations';
import { type BuildScenes, HerdCanvas } from './herd/HerdCanvas';
import { LEAVING, useSceneProgress } from './motion/useSceneProgress';
import { useSelfPlay } from './motion/useSelfPlay';
import { MONTH_GAP, MonthPlot } from './parts/MonthPlot';
import { MotionControl } from './parts/MotionControl';
import { NextCue, type Rest } from './parts/NextCue';
import { SceneFootnote } from './parts/SceneFootnote';

const ARRIVE_SECONDS = 2.4;
/** The llamas let go, and have landed, at these shares of the first screen. */
const LETS_GO = 0.05;
const LANDS = 0.92;
/** The number rests for this share of the hold, then breaks into months. */
const NUMBER_RESTS = 0.45;
const SORT_SECONDS = 3.4;
const SORTED = 0.84;
const DESKTOP = 768;

/**
 * One herd, from the top of the page to the end of the first stat. It spells
 * the year, falls down the page as the reader scrolls, lands as the year's
 * commits, then sorts itself into the months they were made in. Every llama is
 * the same hundred commits the whole way, which is why it's one canvas.
 */
export const WrappedHero = ({ data }: { data: PageBlocksWrappedHero }) => {
  const opening = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const arrived = useMotionValue(1);
  const leaving = useSceneProgress(opening, LEAVING, 0);
  const sorting = useSelfPlay(track, SORT_SECONDS, {
    from: NUMBER_RESTS,
    replays: true,
  });
  const moving = useMotionAllowed();
  const first = data.firstStat;
  const word = data.word ?? '';
  const number = first?.stat ?? '';
  const perLlama = first?.perLlama || 100;

  useEffect(() => {
    const isAway = (opening.current?.getBoundingClientRect().bottom ?? 0) < 0;
    if (!moving || isAway) {
      arrived.set(1);
      return;
    }
    arrived.set(0);
    const controls = animate(arrived, 1, {
      duration: ARRIVE_SECONDS,
      ease: 'linear',
    });
    return () => controls.stop();
  }, [moving, arrived]);

  const fallen = useTransform(leaving, [LETS_GO, LANDS], [0, 1]);
  const sorted = useTransform(sorting, [0, SORTED], [0, 1]);
  const position = useTransform(
    [arrived, fallen, sorted],
    ([come, fall, sort]: number[]) => come + fall + (fall < 1 ? 0 : sort),
  );
  const landed = useTransform(sorting, [SORTED - 0.1, SORTED + 0.06], [0, 1]);
  const numberShown = useTransform(sorting, [0, 0.1], [1, 0]);
  const rests = useMemo<Rest[]>(
    () => [
      { from: 0, to: NUMBER_RESTS },
      { from: NUMBER_RESTS, to: 1, played: sorting },
    ],
    [sorting],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: `moving` pins the words, which moves the months, so measure them again.
  const build = useCallback<BuildScenes>(
    ({ box, boxOf, fontFamily }) => {
      const months: Month[] = (first?.months ?? []).map((month) => ({
        days: month.days ?? 0,
        perDay: month.perDay ?? 0,
      }));
      const count = months.reduce(
        (sum, month) => sum + llamasIn(month, perLlama),
        0,
      );
      const start = lettering(word, count, boxOf(year.current), fontFamily);
      const screen = boxOf(stage.current);
      const middle = lettering(
        number,
        count,
        {
          x: screen.x + screen.width * 0.06,
          y: screen.y + screen.height * 0.14,
          width: screen.width * 0.88,
          height: screen.height * 0.36,
        },
        fontFamily,
      );
      const gap = box.width < DESKTOP ? MONTH_GAP.phone : MONTH_GAP.desktop;
      return [
        { llamas: above(start, box), anchor: year.current },
        { llamas: start, anchor: year.current, rests: true },
        {
          llamas: lowestFirst(middle, start),
          travel: 'tumble',
          anchor: stage.current,
        },
        {
          llamas: monthPiles(months, perLlama, gap, boxOf(plot.current)),
          anchor: stage.current,
          rests: true,
        },
      ];
    },
    [word, number, perLlama, first?.months, moving],
  );

  return (
    <section className="relative w-full overflow-x-clip">
      <MotionControl />
      <div className="relative">
        <div className="herd-stage">
          <HerdCanvas position={position} build={build} magnify />
        </div>
        <div
          ref={opening}
          className="relative flex min-h-[calc(100svh-7rem)] w-full flex-col items-center gap-4 px-4 pt-8 text-center"
        >
          <h1 className={PAGE_TITLE} data-tina-field={tinaField(data, 'title')}>
            {data.title}
          </h1>
          {data.opening && (
            <p
              className={`${BODY} max-w-xl`}
              data-tina-field={tinaField(data, 'opening')}
            >
              {data.opening}
            </p>
          )}
          <div
            ref={year}
            className="min-h-40 w-full max-w-6xl flex-1"
            data-tina-field={tinaField(data, 'word')}
          />
          <p
            className={`${LABEL} max-w-md`}
            data-tina-field={tinaField(data, 'llamaNote')}
          >
            {data.llamaNote}
          </p>
          <TinaClip clip="confetti" className="h-36 w-36 lg:h-48 lg:w-48" />
          {data.whoCounted && (
            <p
              className={`${CAPTION} max-w-2xl pb-6`}
              data-tina-field={tinaField(data, 'whoCounted')}
            >
              {data.whoCounted}
            </p>
          )}
        </div>
        {first && (
          <div ref={track} className="pin-track [--hold:220svh]">
            <div
              ref={stage}
              className="pin-stage flex flex-col gap-4"
              data-tina-field={tinaField(data, 'firstStat')}
            >
              <MonthPlot
                data={first}
                plotRef={plot}
                landed={landed}
                moving={moving}
                numberShown={numberShown}
              />
              <NextCue track={track} rests={rests} />
            </div>
          </div>
        )}
      </div>
      {first && (
        <SceneFootnote
          data={first}
          className="py-10"
          table={{
            name: first.takeaway,
            headings: ['Month', 'Commits a day'],
            rows: (first.months ?? []).map((m) => [m.label, m.perDay]),
          }}
        />
      )}
    </section>
  );
};
