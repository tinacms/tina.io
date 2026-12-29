import { scroll, useMotionValue } from 'framer-motion';
import { type RefObject, useEffect } from 'react';
import { useMotionAllowed } from '@/utils/useMotionAllowed';

/** While a pinned scene is held on screen. */
export const PINNED = ['start start', 'end end'] as const;
/** The same, plus the screen of scrolling that brings it into view. */
export const ENTERING_AND_PINNED = ['start end', 'end end'] as const;
/** From the moment the top reaches mid-screen until the bottom does. */
export const THROUGH_THE_MIDDLE = ['start center', 'end center'] as const;
/** While a scene scrolls away off the top. */
export const LEAVING = ['start start', 'end start'] as const;

/**
 * How far the reader has scrolled through a scene, from 0 to 1. It holds `rest`
 * on the server, without JavaScript and with motion off, so `rest` has to be
 * the value that draws the finished picture.
 *
 * `isReading` is for a figure that describes the spot being read, not a
 * movement: it follows the scroll for everyone.
 */
export const useSceneProgress = (
  ref: RefObject<HTMLElement>,
  offset: readonly [string, string],
  rest = 1,
  isReading = false,
) => {
  const progress = useMotionValue(rest);
  const follows = useMotionAllowed() || isReading;

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    if (!follows) {
      progress.set(rest);
      return;
    }
    return scroll((value: number) => progress.set(value), {
      target: ref.current,
      offset: [...offset] as any,
    });
  }, [ref, offset, progress, rest, follows]);

  return progress;
};
