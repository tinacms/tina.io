import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './useSceneProgress';

/**
 * Lets a picture play once when it scrolls into view. It starts revealed, so
 * the server render, no-JS readers and reduced-motion readers all get the
 * finished picture. Only what is still below the fold is reset and played.
 */
export const useReveal = <T extends HTMLElement>(threshold = 0.35) => {
  const ref = useRef<T>(null);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      !('IntersectionObserver' in window) ||
      prefersReducedMotion() ||
      element.getBoundingClientRect().top < window.innerHeight
    ) {
      return;
    }
    setRevealed(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, revealed };
};
