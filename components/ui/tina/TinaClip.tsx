import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/** Every move the page can ask for. Each one is in this folder's clip files. */
export const TINA_CLIPS = [
  'beret',
  'churros',
  'clogs',
  'confetti',
  'cricket',
  'dance',
  'kangaroo',
  'keepie',
  'nap',
  'pancakes',
  'pretzel',
  'pronk',
  'rocket',
  'shorn',
  'teacup',
  'walk',
  'wave',
  'weekend',
] as const;

export type TinaClipId = (typeof TINA_CLIPS)[number];

type TinaClipProps = {
  clip: TinaClipId;
  /** Play only this part of the clip, in seconds. */
  between?: readonly [number, number];
  /** Show this part of the drawing instead of all of it (an SVG viewBox). */
  crop?: string;
  className?: string;
};

/**
 * Tina from the logo, playing one of her moves. Decoration, so it is hidden
 * from screen readers. The rig downloads when a clip nears the screen, plays
 * only while visible, and holds one pose for reduced motion.
 */
export const TinaClip = ({ clip, between, crop, className }: TinaClipProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [from, to] = between ?? [];

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }
    let frame = 0;
    let cancelled = false;
    let play: () => void;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const load = async () => {
      const { TinaLlama } = await import('./clips');
      const move = TinaLlama.CLIPS.find(({ id }) => id === clip) as any;
      if (cancelled || !move) {
        return;
      }
      svg.replaceChildren();
      const rig = TinaLlama.stage(svg, { vb: move.vb, ground: false } as any);
      if (crop) {
        svg.setAttribute('viewBox', crop);
      }
      move.init?.(rig);
      const pose = (seconds: number) =>
        TinaLlama.render(rig, move.pose(seconds, rig));
      if (still) {
        pose(move.still ?? 0);
        return;
      }
      const begin = from ?? 0;
      const length = (to ?? move.len) - begin;
      const started = performance.now();
      play = () => {
        const seconds = (performance.now() - started) / 1000;
        pose(begin + (seconds % length));
        frame = requestAnimationFrame(play);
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
  }, [clip, crop, from, to]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={cn('tina-clip overflow-visible', className)}
    />
  );
};
