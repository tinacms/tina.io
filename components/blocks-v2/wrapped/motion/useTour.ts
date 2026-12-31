import { type RefObject, useEffect, useState } from 'react';
import { useMotionAllowed } from '@/utils/useMotionAllowed';

/** The scene is on screen once it reaches this far in from the top or bottom. */
const ON_SCREEN = '-35% 0px';

/**
 * Steps through `count` stops by itself while the scene is on screen, until
 * the reader picks a stop or pauses it. Without motion it never starts, and
 * `step` moves on by hand. Leave out `stopMs` when stops last different times,
 * and call `advance` as each one ends.
 */
export const useTour = (
  scene: RefObject<HTMLElement>,
  count: number,
  stopMs?: number,
) => {
  const moving = useMotionAllowed();
  const [active, setActive] = useState(0);
  const [wanted, setWanted] = useState(true);
  const [visible, setVisible] = useState(false);
  const playing = moving && wanted;
  const touring = playing && visible;

  useEffect(() => {
    if (moving) {
      setWanted(true);
    }
  }, [moving]);

  useEffect(() => {
    if (!scene.current) {
      return;
    }
    const watching = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: ON_SCREEN },
    );
    watching.observe(scene.current);
    return () => watching.disconnect();
  }, [scene]);

  useEffect(() => {
    if (!touring || count < 2 || !stopMs) {
      return;
    }
    const timer = setInterval(
      () => setActive((current) => (current + 1) % count),
      stopMs,
    );
    return () => clearInterval(timer);
  }, [touring, count, stopMs]);

  const step = (by: 1 | -1) =>
    setActive((current) => (current + by + count) % count);

  return {
    active,
    moving,
    playing,
    pick: (index: number) => {
      setWanted(false);
      setActive(index);
    },
    step,
    stop: () => setWanted(false),
    advance: () => {
      if (touring) {
        step(1);
      }
    },
    toggle: () => {
      // Moves on at once, so the press is seen to work.
      if (!playing) {
        step(1);
      }
      setWanted(!playing);
    },
  };
};
