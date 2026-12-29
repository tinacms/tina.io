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
import { type BuildFormations, DotCanvas } from './dots/DotCanvas';
import { above, below, lettering } from './dots/formations';
import {
  LEAVING,
  prefersReducedMotion,
  useSceneProgress,
} from './motion/useSceneProgress';

const ARRIVE_SECONDS = 2.4;
/** The dots let go once the reader has scrolled this far into the page. */
const LET_GO = 0.12;

/**
 * The year, spelled by the same dots the first stat is made of. They rain in,
 * step aside for the pointer, and drop off the bottom as the reader scrolls.
 */
export const WrappedHero = ({ data }: { data: PageBlocksWrappedHero }) => {
  const section = useRef<HTMLElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const arrived = useMotionValue(1);
  const leaving = useSceneProgress(section, LEAVING, 0);
  const word = data.dots ?? '';
  const count = data.dotCount || 2000;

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

  const progress = useTransform([arrived, leaving], ([come, go]: number[]) => {
    const gone = Math.max(0, (go - LET_GO) / (1 - LET_GO));
    return come * 0.5 + gone * 0.5;
  });

  const build = useCallback<BuildFormations>(
    ({ box, boxOf, fontFamily }) => {
      const spelled = lettering(word, count, boxOf(plot.current), fontFamily);
      return [above(spelled, box), spelled, below(spelled, box)];
    },
    [word, count],
  );

  return (
    <section
      ref={section}
      className="relative flex min-h-[calc(100svh-7rem)] w-full flex-col items-center gap-4 overflow-hidden px-4 pt-8 text-center"
    >
      <DotCanvas progress={progress} build={build} playful />
      <h1
        className={`${PAGE_TITLE} relative`}
        data-tina-field={tinaField(data, 'title')}
      >
        {data.title}
      </h1>
      {data.opening && (
        <p
          className={`${BODY} relative max-w-xl`}
          data-tina-field={tinaField(data, 'opening')}
        >
          {data.opening}
        </p>
      )}
      <div
        ref={plot}
        className="min-h-40 w-full max-w-6xl flex-1"
        data-tina-field={tinaField(data, 'dots')}
      />
      <p
        className={`${LABEL} relative`}
        data-tina-field={tinaField(data, 'dotNote')}
      >
        {data.dotNote}
      </p>
      <TinaClip
        clip="confetti"
        className="relative h-40 w-40 lg:h-56 lg:w-56"
      />
      {data.whoCounted && (
        <p
          className={`${CAPTION} relative max-w-2xl pb-6`}
          data-tina-field={tinaField(data, 'whoCounted')}
        >
          {data.whoCounted}
        </p>
      )}
    </section>
  );
};
