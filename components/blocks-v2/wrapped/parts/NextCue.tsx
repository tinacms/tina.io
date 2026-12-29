import {
  type MotionValue,
  motion,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { type RefObject, useState } from 'react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { DATA } from '@/component/styles/data';
import { LABEL } from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { holdLength, useHold } from '../motion/useHold';
import { prefersReducedMotion } from '../motion/useSceneProgress';

/** A stretch of a pinned scene's hold where the picture is at rest. */
export type Rest = {
  /** Shares of the hold. A rest that ends at 1 leads to the next section. */
  from: number;
  to: number;
  /** How far the animation before it has got. The rest starts at 1. */
  played?: MotionValue<number>;
};

type NextCueProps = {
  track: RefObject<HTMLElement>;
  /** Keep this outside the component, or in a useMemo. */
  rests: Rest[];
};

/** Lands just past the line, so the next animation has started. */
const PAST = 0.01;

/** The first section that starts below this scene. */
const nextSection = (track: HTMLElement) => {
  const { bottom } = track.getBoundingClientRect();
  return Array.from(document.querySelectorAll('section')).find(
    (section) => section.getBoundingClientRect().top >= bottom - 1,
  );
};

/**
 * Shows up while a pinned scene rests. The page looks stuck there, so the ring
 * fills as the reader scrolls through the pause, and a press skips it.
 */
export const NextCue = ({ track, rests }: NextCueProps) => {
  const held = useHold(track);
  const [resting, setResting] = useState(-1);
  const filled = useTransform(held, (share) => {
    const rest = rests.find(({ to }) => share <= to) ?? rests[0];
    return Math.max(0, (share - rest.from) / (rest.to - rest.from));
  });

  const check = () => {
    const share = held.get();
    setResting(
      rests.findIndex(
        ({ from, to, played }) =>
          share >= from &&
          share <= to &&
          share < 1 &&
          (played?.get() ?? 1) >= 0.99,
      ),
    );
  };
  useMotionValueEvent(held, 'change', check);
  // Every scene has one animation, so one listener covers it.
  const animation = rests.find(({ played }) => played)?.played;
  useMotionValueEvent(animation ?? held, 'change', check);

  const goOn = () => {
    const element = track.current;
    const rest = rests[resting];
    if (!element || !rest) {
      return;
    }
    const target =
      rest.to < 1
        ? element.getBoundingClientRect().top +
          (rest.to + PAST) * holdLength(element)
        : (nextSection(element)?.getBoundingClientRect().top ??
          element.getBoundingClientRect().bottom);
    window.scrollTo({
      top: window.scrollY + target,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  };

  return (
    <div
      className={cn(
        'absolute inset-x-0 bottom-4 z-20 flex justify-center transition-[opacity,translate,visibility] duration-500 motion-reduce:hidden',
        resting < 0 && 'invisible translate-y-6 opacity-0',
      )}
    >
      <button
        type="button"
        onClick={goOn}
        className={`${FOCUS_RING} flex cursor-pointer items-center gap-3 rounded-full bg-white py-1.5 pl-5 pr-1.5 shadow-lg transition-shadow hover:shadow-xl`}
      >
        <span className={LABEL}>Next</span>
        <span className="relative flex size-10 items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className="absolute inset-0 size-full -rotate-90"
            fill="none"
            strokeWidth="3"
          >
            <circle
              cx="20"
              cy="20"
              r="18"
              className={`${DATA.rule} stroke-current`}
            />
            <motion.circle
              cx="20"
              cy="20"
              r="18"
              strokeLinecap="round"
              className={`${DATA.lead} stroke-current`}
              style={{ pathLength: filled }}
            />
          </svg>
          <ChevronDown aria-hidden="true" className="nudge-down size-5" />
        </span>
      </button>
    </div>
  );
};
