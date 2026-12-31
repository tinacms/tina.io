import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  allowMotion,
  takeMotionControl,
  useMotionAllowed,
} from '@/utils/useMotionAllowed';
import { keepPlace } from '../motion/keepPlace';
import { TourButton } from './TourButton';

/** The footer has nothing to pause, and has links where the button sits. */
const useFooterShown = () => {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) {
      return;
    }
    const watching = new IntersectionObserver(
      ([entry]) => setShown(entry.isIntersecting),
      { rootMargin: '0px 0px -30% 0px' },
    );
    watching.observe(footer);
    return () => watching.disconnect();
  }, []);

  return shown;
};

/**
 * Stops or starts everything that moves on the page. It stays in the corner,
 * clear of the menu button, the Next pill and the chat.
 */
export const MotionControl = () => {
  const moving = useMotionAllowed();
  const [ready, setReady] = useState(false);
  const footerShown = useFooterShown();

  useEffect(() => {
    setReady(true);
    return takeMotionControl(keepPlace);
  }, []);

  return (
    <div
      className={cn(
        'fixed bottom-4 left-4 z-30 rounded-full bg-white shadow-lg transition-shadow hover:shadow-xl',
        // It can't know what to say, or do anything, before the page is ready.
        (!ready || footerShown) && 'invisible',
      )}
    >
      <TourButton
        playing={moving}
        what="animations"
        onClick={() => allowMotion(!moving)}
      />
    </div>
  );
};
