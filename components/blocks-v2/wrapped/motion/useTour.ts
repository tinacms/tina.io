import { type RefObject, useEffect, useState } from 'react';
import { prefersReducedMotion } from './useSceneProgress';

/**
 * Steps through `count` stops by itself while the scene is on screen, until
 * the reader picks a stop or pauses it. Reduced motion never starts it.
 */
export const useTour = (
  scene: RefObject<HTMLElement>,
  count: number,
  stopMs: number,
) => {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const touring = playing && visible;

  useEffect(() => {
    setPlaying(!prefersReducedMotion());
    if (!scene.current) {
      return;
    }
    const watching = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 },
    );
    watching.observe(scene.current);
    return () => watching.disconnect();
  }, [scene]);

  useEffect(() => {
    if (!touring || count < 2) {
      return;
    }
    const timer = setInterval(
      () => setActive((current) => (current + 1) % count),
      stopMs,
    );
    return () => clearInterval(timer);
  }, [touring, count, stopMs]);

  return {
    active,
    playing,
    pick: (index: number) => {
      setPlaying(false);
      setActive(index);
    },
    toggle: () => setPlaying((current) => !current),
  };
};
