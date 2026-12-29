import { animate, type EasingDefinition, useMotionValue } from 'framer-motion';
import { useEffect } from 'react';
import { useMotionAllowed } from '@/utils/useMotionAllowed';

/**
 * 0 to 1 over `seconds` once `revealed` is true. Rests at 1, like useReveal, and
 * goes straight there if motion is turned off halfway.
 */
export const usePlayed = (
  revealed: boolean,
  seconds: number,
  ease: EasingDefinition = 'linear',
) => {
  const played = useMotionValue(1);
  const moving = useMotionAllowed();

  useEffect(() => {
    if (!moving) {
      played.set(1);
      return;
    }
    if (!revealed) {
      played.set(0);
      return;
    }
    if (played.get() === 1) {
      return;
    }
    const controls = animate(played, 1, { duration: seconds, ease });
    return () => controls.stop();
  }, [moving, revealed, seconds, ease, played]);

  return played;
};
