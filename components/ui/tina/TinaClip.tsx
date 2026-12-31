import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useMotionAllowed } from '@/utils/useMotionAllowed';

/** Every move the page can ask for. Each one is in this folder's clip files. */
export const TINA_CLIPS = [
  'baguette',
  'confetti',
  'cricket',
  'dance',
  'dumplings',
  'dyke',
  'guitar',
  'hockey',
  'koala',
  'nap',
  'pizza',
  'pretzel',
  'pronk',
  'rocket',
  'shorn',
  'spaghetti',
  'teacup',
  'walk',
  'wave',
  'weekend',
] as const;

export type TinaClipId = (typeof TINA_CLIPS)[number];

const MAX_FRAME_SECONDS = 0.1;

type TinaClipProps = {
  clip: TinaClipId;
  /** Runs each time she gets to the end of the move, before it starts again. */
  onEnd?: () => void;
  className?: string;
};

/**
 * Tina from the logo, playing one of her moves. Decoration, so it is hidden
 * from screen readers. The rig downloads when a clip nears the screen, plays
 * only while visible, and holds one pose when motion is off.
 */
export const TinaClip = ({ clip, onEnd, className }: TinaClipProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  const moving = useMotionAllowed();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }
    let frame = 0;
    let cancelled = false;
    let play: () => void;

    const load = async () => {
      const { TinaLlama } = await import('./clips');
      const move = TinaLlama.CLIPS.find(({ id }) => id === clip) as any;
      if (cancelled || !move) {
        return;
      }
      svg.replaceChildren();
      const rig = TinaLlama.stage(svg, { vb: move.vb, ground: false } as any);
      move.init?.(rig);
      const pose = (seconds: number) =>
        TinaLlama.render(rig, move.pose(seconds, rig));
      if (!moving) {
        pose(move.still ?? 0);
        return;
      }
      let seconds = 0;
      let last = performance.now();
      play = () => {
        // Off screen no frames run, so a short step picks up where she stopped.
        const now = performance.now();
        seconds += Math.min(MAX_FRAME_SECONDS, (now - last) / 1000);
        last = now;
        pose(seconds % move.len);
        frame = requestAnimationFrame(play);
        if (seconds >= move.len) {
          seconds %= move.len;
          onEndRef.current?.();
        }
      };
      play();
    };

    let loading = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (!entry.isIntersecting) {
          return;
        }
        if (!loading) {
          loading = true;
          load();
        } else {
          play?.();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(svg);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [clip, moving]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={cn('tina-clip overflow-visible', className)}
    />
  );
};
