import { useEffect, useRef, useState } from 'react';
import { motionSwitched, useMotionAllowed } from '@/utils/useMotionAllowed';

/** Long enough for the start of a picture to be drawn before it plays. */
const REWIND_MS = 50;

/**
 * Lets a picture play once when it scrolls into view. It starts revealed, so
 * the server render, no-JS readers and anyone who has motion off all get the
 * finished picture. Only what is still below the fold is reset and played.
 *
 * Turning motion on plays the picture being looked at from its start, so the
 * reader sees that it worked.
 */
export const useReveal = <T extends HTMLElement>(threshold = 0.35) => {
  const ref = useRef<T>(null);
  const [revealed, setRevealed] = useState(true);
  const moving = useMotionAllowed();

  useEffect(() => {
    const element = ref.current;
    if (!moving) {
      setRevealed(true);
      return;
    }
    if (!element || !('IntersectionObserver' in window)) {
      return;
    }
    let rewinding: ReturnType<typeof setTimeout> | undefined;
    let isFirst = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const { isIntersecting, boundingClientRect } = entry;
        if (isFirst) {
          isFirst = false;
          const isBelow = boundingClientRect.top >= window.innerHeight;
          if (isBelow) {
            setRevealed(false);
          } else {
            observer.disconnect();
            if (isIntersecting && motionSwitched()) {
              setRevealed(false);
              rewinding = setTimeout(() => setRevealed(true), REWIND_MS);
            }
          }
        } else if (isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(element);
    return () => {
      clearTimeout(rewinding);
      observer.disconnect();
    };
  }, [threshold, moving]);

  return { ref, revealed };
};
