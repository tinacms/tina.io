import { useMotionValue } from 'framer-motion';
import { type RefObject, useEffect } from 'react';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** How many pixels of scrolling a `pin-track` holds its stage for. */
export const holdLength = (track: HTMLElement) =>
  Math.max(0, track.offsetHeight - window.innerHeight);

/** How much of a pinned scene's hold has been scrolled: -1 before it pins, then 0 to 1. */
export const heldShare = (track: HTMLElement) => {
  const { top } = track.getBoundingClientRect();
  return top > 1 ? -1 : clamp(-top / Math.max(1, holdLength(track)));
};

/** `heldShare`, kept up to date as the page scrolls. */
export const useHold = (track: RefObject<HTMLElement>) => {
  const held = useMotionValue(-1);

  useEffect(() => {
    const update = () => {
      if (track.current) {
        held.set(heldShare(track.current));
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [track, held]);

  return held;
};
