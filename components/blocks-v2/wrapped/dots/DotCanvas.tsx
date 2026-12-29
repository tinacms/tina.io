import type { MotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { Box, DotColour, Formation } from './formations';
import { seeded } from './formations';

export type Stage = {
  box: Box;
  /** An element's box, measured from the canvas's own corner. */
  boxOf: (element: HTMLElement | null) => Box;
  fontFamily: string;
};

export type BuildFormations = (stage: Stage) => Formation[];

type DotCanvasProps = {
  /** 0 is the first formation, 1 the last, evenly spaced between. */
  progress: MotionValue<number>;
  /** Keep this stable (useCallback): a new one rebuilds every formation. */
  build: BuildFormations;
  /** Dots swarm across in an arc, or fall and bounce. */
  travel?: 'swarm' | 'drop';
  /** Dots step out of the pointer's way. */
  playful?: boolean;
  className?: string;
};

/** The share of a move that one dot spends moving. The rest is the stagger. */
const FLIGHT = 0.45;
const MAX_PIXEL_RATIO = 2;
const POINTER_REACH = 90;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const smooth = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const bounce = (t: number) => {
  if (t < 0.6) {
    return (t / 0.6) ** 2;
  }
  if (t < 0.85) {
    return 1 - 0.09 * (1 - ((t - 0.725) / 0.125) ** 2);
  }
  return 1 - 0.02 * (1 - ((t - 0.925) / 0.075) ** 2);
};

/** Thousands of dots that move between formations. Decoration: pair with text. */
export const DotCanvas = ({
  progress,
  build,
  travel = 'swarm',
  playful = false,
  className,
}: DotCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return;
    }
    let formations: Formation[] = [];
    let colours: Partial<Record<DotColour, string>> = {};
    let frame = 0;
    let onScreen = true;
    let cancelled = false;
    let pushed = new Float32Array(0);
    const pointer = { x: 0, y: 0, active: false };

    /** Eases one dot's push towards where the pointer wants it. */
    const push = (i: number, x: number, y: number) => {
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const distance = Math.hypot(dx, dy) || 1;
      const force =
        pointer.active && distance < POINTER_REACH
          ? (POINTER_REACH - distance) * 0.7
          : 0;
      pushed[i * 2] += ((dx / distance) * force - pushed[i * 2]) * 0.14;
      pushed[i * 2 + 1] += ((dy / distance) * force - pushed[i * 2 + 1]) * 0.14;
      return Math.abs(pushed[i * 2]) + Math.abs(pushed[i * 2 + 1]);
    };

    const draw = () => {
      frame = 0;
      const count = formations[0]?.length ?? 0;
      context.clearRect(0, 0, canvas.width, canvas.height);
      const last = Math.max(1, formations.length - 1);
      const position = clamp(progress.get()) * last;
      const leg = Math.min(Math.floor(position), last - 1);
      const from = formations[leg];
      const to = formations[leg + 1] ?? from;
      const t = position - leg;
      const paths = new Map<DotColour, Path2D>();
      let restless = 0;

      for (let i = 0; i < count; i += 1) {
        const a = from[i];
        const b = to[i];
        const local = clamp((t - b.order * (1 - FLIGHT)) / FLIGHT);
        const across = smooth(local);
        const down = travel === 'drop' ? bounce(local) : across;
        let x = a.x + (b.x - a.x) * across;
        let y = a.y + (b.y - a.y) * down;
        if (travel === 'swarm' && local > 0 && local < 1) {
          const arc = Math.sin(Math.PI * local);
          x += arc * (seeded(i, 7) - 0.5) * 80;
          y -= arc * seeded(i, 8) * 60;
        }
        if (playful) {
          restless = Math.max(restless, push(i, x, y));
          x += pushed[i * 2];
          y += pushed[i * 2 + 1];
        }
        const r = a.r + (b.r - a.r) * across;
        const colour = local < 0.5 ? a.colour : b.colour;
        let path = paths.get(colour);
        if (!path) {
          path = new Path2D();
          paths.set(colour, path);
        }
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
      paths.forEach((path, colour) => {
        context.fillStyle = colours[colour] ?? '';
        context.fill(path);
      });
      if (restless > 0.1) {
        schedule();
      }
    };

    const schedule = () => {
      if (!frame && onScreen && !cancelled) {
        frame = requestAnimationFrame(draw);
      }
    };

    const rebuild = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (cancelled || !width || !height) {
        return;
      }
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const style = getComputedStyle(canvas);
      const token = (name: DotColour) => style.getPropertyValue(name).trim();
      colours = {
        '--data-lead': token('--data-lead'),
        '--data-lead-soft': token('--data-lead-soft'),
        '--data-compare': token('--data-compare'),
        '--data-context': token('--data-context'),
      };
      formations = build({
        box: { x: 0, y: 0, width, height },
        boxOf: (element) => {
          const origin = canvas.getBoundingClientRect();
          const box = element?.getBoundingClientRect();
          return {
            x: (box?.left ?? 0) - origin.left,
            y: (box?.top ?? 0) - origin.top,
            width: box?.width ?? 0,
            height: box?.height ?? 0,
          };
        },
        fontFamily: style.fontFamily,
      });
      // Formations share their dots, so only draw the ones they all have.
      const shared = Math.min(...formations.map((f) => f.length));
      formations = formations.map((f) => f.slice(0, shared));
      pushed = new Float32Array(shared * 2);
      draw();
    };

    const onPointerMove = (event: PointerEvent) => {
      const { left, top } = canvas.getBoundingClientRect();
      pointer.x = event.clientX - left;
      pointer.y = event.clientY - top;
      pointer.active = event.pointerType === 'mouse';
      schedule();
    };

    // Lettering is traced from the heading font, so wait for it.
    const { fontFamily } = getComputedStyle(canvas);
    document.fonts
      .load(`600 100px ${fontFamily}`)
      .catch(() => undefined)
      .then(rebuild);

    const resizing = new ResizeObserver(rebuild);
    resizing.observe(canvas);
    const watching = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });
    watching.observe(canvas);
    const stopListening = progress.on('change', schedule);
    if (playful) {
      window.addEventListener('pointermove', onPointerMove);
    }
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizing.disconnect();
      watching.disconnect();
      stopListening();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [progress, build, travel, playful]);

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        'pointer-events-none absolute inset-0 size-full font-ibm-plex',
        className,
      )}
    />
  );
};
