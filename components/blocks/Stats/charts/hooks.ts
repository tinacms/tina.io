'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { type RefObject, useEffect, useRef, useState } from 'react';

/** The element's width in pixels, kept up to date as the layout changes. */
export function useElementWidth<T extends HTMLElement>(): [
  RefObject<T>,
  number,
] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    setWidth(element.clientWidth);
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/**
 * Whether a chart should draw itself in: once it scrolls into view, and never
 * for people who asked for reduced motion.
 */
export function useReveal<T extends Element>(): {
  ref: RefObject<T>;
  shown: boolean;
  animate: boolean;
} {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduced = useReducedMotion() ?? false;
  return { ref, shown: reduced || inView, animate: !reduced };
}

/**
 * The point a pointer or the arrow keys pick out in a chart of `count`
 * points. `indexAt` turns a pointer's x (relative to the chart) into a point.
 */
export function useActivePoint(count: number, indexAt: (x: number) => number) {
  const [active, setActive] = useState<number | null>(null);
  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = indexAt(event.clientX - box.left);
    setActive(Math.max(0, Math.min(count - 1, index)));
  };
  return {
    active,
    clear: () => setActive(null),
    handlers: {
      onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
        pick(event);
        // A touch drag doesn't focus the chart, and losing focus clears it.
        if (event.pointerType === 'touch') {
          event.currentTarget.focus({ preventScroll: true });
        }
      },
      onPointerMove: pick,
      // A lifted finger also leaves, but its point stays up to be read.
      onPointerLeave: (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== 'touch') {
          setActive(null);
        }
      },
      // The touch turned into a page scroll.
      onPointerCancel: () => setActive(null),
      onBlur: () => setActive(null),
      onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const step = event.key === 'ArrowRight' ? 1 : -1;
          setActive((current) =>
            Math.max(
              0,
              Math.min(
                count - 1,
                current == null ? (step > 0 ? 0 : count - 1) : current + step,
              ),
            ),
          );
        } else if (event.key === 'Escape') {
          setActive(null);
        }
      },
    },
  };
}
