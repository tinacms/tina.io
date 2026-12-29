import { animate, useMotionValue, useTransform } from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';
import type { PageBlocksWrappedHero } from 'tina/__generated__/types';
import { tinaField } from 'tinacms/dist/react';
import {
  BODY,
  CAPTION,
  LABEL,
  PAGE_TITLE,
} from '@/component/styles/typography';
import { TinaClip } from '@/component/ui/tina/TinaClip';
import {
  above,
  lettering,
  llamasIn,
  lowestFirst,
  type Month,
  monthPiles,
} from './herd/formations';
import { type BuildScenes, HerdCanvas } from './herd/HerdCanvas';
import {
  LEAVING,
  prefersReducedMotion,
  useSceneProgress,
} from './motion/useSceneProgress';
import { useSelfPlay } from './motion/useSelfPlay';
import { MONTH_GAP, MonthPlot } from './parts/MonthPlot';
import { SceneFootnote } from './parts/SceneFootnote';

const ARRIVE_SECONDS = 2.4;
/** The llamas let go, and have landed, at these shares of the first screen. */
const LETS_GO = 0.05;
const LANDS = 0.92;
/** The number is held, then breaks into months. */
const SORT_SECONDS = 4.6;
const BREAKS = 0.26;
const SORTED = 0.86;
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
  const sorting = useSelfPlay(track, SORT_SECONDS, true);
  const first = data.firstStat;
  const word = data.word ?? '';
  const number = first?.stat ?? '';
  const perLlama = first?.perLlama || 100;

  useEffect(() => {
    if (prefersReducedMotion()) {
      return;
    }
    arrived.set(0);
    const controls = animate(arrived, 1, {
      duration: ARRIVE_SECONDS,
      ease: 'linear',
    });
    return () => controls.stop();
  }, [arrived]);

  const fallen = useTransform(leaving, [LETS_GO, LANDS], [0, 1]);
  const sorted = useTransform(sorting, [BREAKS, SORTED], [0, 1]);
  const position = useTransform(
    [arrived, fallen, sorted],
    ([come, fall, sort]: number[]) => come + fall + (fall < 1 ? 0 : sort),
  );
  const landed = useTransform(sorting, [SORTED - 0.08, SORTED + 0.04], [0, 1]);
  // The words step aside while the herd crosses them.
  const headingY = useTransform(sorting, [0.4, 0.5], ['29svh', '0svh']);
  const headingShown = useTransform(
    sorting,
    [BREAKS, BREAKS + 0.06, 0.52, 0.62],
    [1, 0, 0, 1],
  );

  const build = useCallback<BuildScenes>(
    ({ box, boxOf, fontFamily }) => {
      const months: Month[] = (first?.months ?? []).map((month) => ({
        days: month.days ?? 0,
        perDay: month.perDay ?? 0,
        highlight: month.highlight,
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
    [word, number, perLlama, first?.months],
  );

  return (
    <section className="relative w-full overflow-x-clip">
      <div className="relative">
        <div className="herd-stage">
          <HerdCanvas position={position} build={build} />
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
          <div ref={track} className="pin-track">
            <div
              ref={stage}
              className="pin-stage flex flex-col gap-2 pb-4"
              data-tina-field={tinaField(data, 'firstStat')}
            >
              <MonthPlot
                data={first}
                plotRef={plot}
                landed={landed}
                headingStyle={{ y: headingY, opacity: headingShown }}
              />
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
