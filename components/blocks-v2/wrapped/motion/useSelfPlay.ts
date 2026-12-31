import { animate, useMotionValue, useTransform } from 'framer-motion';
import { type RefObject, useEffect } from 'react';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import { heldShare } from './useHold';

/** Without a `from`, starts once the scene's top is this far up the screen. */
const STARTS = 0.4;
/** Scrolling can hurry a scene to its end in this share of what's left to hold. */
const HURRY = 0.5;
/** A scene winds back once the reader is this far above where it started. */
const SLACK = 0.06;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

type SelfPlay = {
  /** Waits for this share of the hold, so whatever came before has a rest too. */
  from?: number;
  /** Winds back when the reader scrolls up past the start. */
  replays?: boolean;
};

/**
 * 0 to 1, by itself, once a pinned scene (`pin-track`) arrives. Nobody has to
 * keep scrolling to see the end. A reader who does scroll on gets there
 * sooner, and always has the second half of the hold left to look at it.
 *
 * It holds 1, the finished picture, on the server, without JavaScript and with
 * motion off.
 */
export const useSelfPlay = (
  track: RefObject<HTMLElement>,
  seconds: number,
  { from = 0, replays = false }: SelfPlay = {},
) => {
  const clock = useMotionValue(1);
  const hurried = useMotionValue(0);
  const moving = useMotionAllowed();

  useEffect(() => {
    const element = track.current;
    hurried.set(0);
    if (!element || !moving) {
      clock.set(1);
      return;
    }
    let started = element.getBoundingClientRect().bottom < 0;
    if (started) {
      return;
    }
    let controls: ReturnType<typeof animate> | undefined;
    clock.set(0);

    const check = () => {
      const { top } = element.getBoundingClientRect();
      const screen = window.innerHeight;
      const held = heldShare(element);
      const arrived = from ? held >= from : top < screen * STARTS;
      const left = from ? held < from - SLACK : top > screen * (STARTS + SLACK);
      if (!started && arrived) {
        started = true;
        controls?.stop();
        controls = animate(clock, 1, {
          duration: seconds * (1 - clock.get()),
          ease: 'linear',
        });
      }
      if (started && replays && left) {
        started = false;
        controls?.stop();
        controls = animate(clock, 0, { duration: 0.6, ease: 'easeOut' });
        hurried.set(0);
      }
      if (started) {
        const through = clamp((held - from) / ((1 - from) * HURRY));
        hurried.set(Math.max(hurried.get(), through));
      }
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      controls?.stop();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [track, seconds, from, replays, moving, clock, hurried]);

  return useTransform([clock, hurried], ([time, scrolled]: number[]) =>
    Math.max(time, scrolled),
  );
};
