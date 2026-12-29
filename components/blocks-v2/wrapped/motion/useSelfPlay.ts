import { animate, useMotionValue, useTransform } from 'framer-motion';
import { type RefObject, useEffect } from 'react';
import { prefersReducedMotion } from './useSceneProgress';

/** Starts once the scene's top is this far up the screen. */
const STARTS = 0.4;
/** Scrolling can hurry a scene to its end in this share of the hold. */
const HURRY = 0.5;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * 0 to 1, by itself, once a pinned scene (`pin-track`) arrives. Nobody has to
 * keep scrolling to see the end. A reader who does scroll on gets there
 * sooner, and always has the second half of the hold left to look at it.
 *
 * It holds 1, the finished picture, on the server, without JavaScript and for
 * reduced motion. `replays` winds it back when the reader scrolls up past it.
 */
export const useSelfPlay = (
  track: RefObject<HTMLElement>,
  seconds: number,
  replays = false,
) => {
  const clock = useMotionValue(1);
  const hurried = useMotionValue(0);

  useEffect(() => {
    const element = track.current;
    if (!element || prefersReducedMotion()) {
      return;
    }
    let started = element.getBoundingClientRect().bottom < 0;
    if (started) {
      return;
    }
    let controls: ReturnType<typeof animate> | undefined;
    clock.set(0);

    const check = () => {
      const { top, height } = element.getBoundingClientRect();
      const screen = window.innerHeight;
      if (!started && top < screen * STARTS) {
        started = true;
        controls?.stop();
        controls = animate(clock, 1, {
          duration: seconds * (1 - clock.get()),
          ease: 'linear',
        });
      }
      if (started && replays && top > screen * (STARTS + 0.1)) {
        started = false;
        controls?.stop();
        controls = animate(clock, 0, { duration: 0.6, ease: 'easeOut' });
        hurried.set(0);
      }
      if (started) {
        const held = clamp(-top / Math.max(1, height - screen));
        hurried.set(Math.max(hurried.get(), clamp(held / HURRY)));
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
  }, [track, seconds, replays, clock, hurried]);

  return useTransform([clock, hurried], ([time, scrolled]: number[]) =>
    Math.max(time, scrolled),
  );
};
