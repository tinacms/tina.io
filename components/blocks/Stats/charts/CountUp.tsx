'use client';

import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

/**
 * A number that counts up from zero the first time it scrolls into view.
 * Screen readers get `spoken` instead, once, not every frame.
 */
export function CountUp({
  value,
  format,
  spoken,
  className,
}: {
  value: number;
  format: (value: number) => string;
  spoken: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView) {
      return;
    }
    if (reduced) {
      setShown(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: setShown,
    });
    return () => controls.stop();
  }, [inView, reduced, value]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true">
        {format(shown)}
      </span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
