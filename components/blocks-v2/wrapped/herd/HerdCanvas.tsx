import type { MotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import type { Box, Formation, LlamaColour } from './formations';
import { seeded } from './formations';
import {
  HEIGHT_PER_RADIUS,
  LLAMA_SHAPE,
  loadLlama,
  makeSprites,
  type Sprites,
} from './llama';
import type { Pose } from './pour';

export type Stage = {
  box: Box;
  /** An element's box, measured from the canvas's own corner. */
  boxOf: (element: HTMLElement | null) => Box;
  fontFamily: string;
  /** The logo llama's outline. */
  llama: Path2D;
};

export type Scene = {
  llamas: Formation;
  /** How they get here from the scene before. */
  travel?: 'swarm' | 'tumble';
  /** They stand still on the page with this element as the page scrolls. */
  anchor?: HTMLElement | null;
  /** With motion off, the canvas draws every resting scene at once, and no travelling. */
  rests?: boolean;
};

/** Moves the llamas itself, for physics. Gets the position, and 1 is at rest. */
export type Act = (position: number) => Pose[];

export type BuildScenes = (stage: Stage) => Scene[] | Act;

type HerdCanvasProps = {
  /** 0 is the first scene, 1 the second, and so on. */
  position: MotionValue<number>;
  /** Keep this stable (useCallback): a new one rebuilds every scene. */
  build: BuildScenes;
  /** Makes the pointer a magnifying glass, so people can see they're llamas. */
  magnify?: boolean;
  /** Scenes from this one on repeat for as long as `position` keeps climbing. */
  loopFrom?: number;
  className?: string;
};

/** The share of a move that one llama spends moving. The rest is the stagger. */
const FLIGHT = 0.45;
/** How fast the herd catches up with the scroll, per second. */
const CATCH_UP = 11;
const MAX_FRAME_SECONDS = 0.05;
/** The magnifying glass under the pointer. */
const LENS_RADIUS = 130;
const LENS_POWER = 2.8;
const TOUCH_LENS_MS = 1600;

const COLOURS: LlamaColour[] = [
  '--data-lead',
  '--data-lead-soft',
  '--data-compare',
  '--data-context',
];

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const smooth = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

/** Lets go slowly, then settles, for a long way down. */
const settle = (t: number) => (t < 0.7 ? 1.4 * t * t : 1 - (1 - t) ** 2 * 3.5);

/**
 * Thousands of llamas that move between scenes, small enough to pass for dots.
 * Decoration: pair it with text.
 */
export const HerdCanvas = ({
  position,
  build,
  magnify = false,
  loopFrom,
  className,
}: HerdCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const moving = useMotionAllowed();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return;
    }
    let scenes: (Scene & { builtAt: number })[] = [];
    let act: Act | undefined;
    let sprites: Sprites | undefined;
    let llama: Path2D | undefined;
    let ratio = 1;
    let frame = 0;
    let shown: number | undefined;
    let drawnAt = 0;
    let onScreen = true;
    let cancelled = false;
    const lens = { x: 0, y: 0, power: 0, wanted: 0, timer: 0 };

    /** Draws one llama, standing at x,y, through the magnifying glass. */
    const stamp = (
      x: number,
      y: number,
      r: number,
      angle: number,
      colour: LlamaColour,
    ) => {
      let height = r * HEIGHT_PER_RADIUS;
      if (y < -height || y > canvas.height / ratio + height || !sprites) {
        return;
      }
      if (lens.power > 0.01) {
        const dx = x - lens.x;
        const dy = y - lens.y;
        const away = Math.hypot(dx, dy) / LENS_RADIUS;
        if (away < 1) {
          // A fisheye: llamas grow, and make room for each other.
          const power = LENS_POWER * lens.power;
          const spread = (power + 1) / (power * away + 1);
          x = lens.x + dx * spread;
          y = lens.y + dy * spread;
          height *= 1 + (spread - 1) * (1 - away);
        }
      }
      const width = height * LLAMA_SHAPE;
      const sprite = sprites(colour, height * ratio);
      if (angle) {
        const cos = Math.cos(angle) * ratio;
        const sin = Math.sin(angle) * ratio;
        context.setTransform(cos, sin, -sin, cos, x * ratio, y * ratio);
        context.drawImage(sprite, -width / 2, -height / 2, width, height);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      } else {
        context.drawImage(sprite, x - width / 2, y - height / 2, width, height);
      }
    };

    const draw = (now: number) => {
      frame = 0;
      const corner = canvas.getBoundingClientRect();
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, corner.width, corner.height);
      const moved = scenes.map(({ anchor, builtAt }) =>
        anchor ? anchor.getBoundingClientRect().top - corner.top - builtAt : 0,
      );

      const elapsed = Math.min(MAX_FRAME_SECONDS, (now - drawnAt) / 1000);
      drawnAt = now;
      lens.power += (lens.wanted - lens.power) * (1 - Math.exp(-elapsed * 10));

      if (!moving) {
        for (const { x, y, r, angle, colour } of act?.(1) ?? []) {
          stamp(x, y, r, angle, colour);
        }
        scenes.forEach(({ llamas, rests }, i) => {
          if (rests) {
            for (const { x, y, r, colour } of llamas) {
              stamp(x, y + moved[i], r, 0, colour);
            }
          }
        });
        return;
      }

      const last =
        loopFrom === undefined
          ? Math.max(1, scenes.length - 1)
          : Number.POSITIVE_INFINITY;
      const sceneAt = (index: number) =>
        loopFrom === undefined || index < scenes.length
          ? index
          : loopFrom + ((index - loopFrom) % (scenes.length - loopFrom));
      const target = Math.min(last, Math.max(0, position.get()));
      shown ??= target;
      shown += (target - shown) * (1 - Math.exp(-elapsed * CATCH_UP));
      // Physics keeps its own time. Easing back to 0 would replay it each frame.
      if (act || Math.abs(target - shown) < 0.0005) {
        shown = target;
      }
      for (const { x, y, r, angle, colour } of act?.(shown) ?? []) {
        stamp(x, y, r, angle, colour);
      }
      const leg = Math.min(Math.floor(shown), last - 1);
      const before = sceneAt(leg);
      const after = sceneAt(leg + 1);
      const from = scenes[before];
      const to = scenes[after] ?? from;
      const t = shown - leg;
      const travel = to?.travel ?? 'swarm';

      for (let i = 0; i < (from?.llamas.length ?? 0); i += 1) {
        const a = from.llamas[i];
        const b = to.llamas[i];
        const local = clamp((t - b.order * (1 - FLIGHT)) / FLIGHT);
        const across = smooth(local);
        const down = travel === 'tumble' ? settle(local) : across;
        const startY = a.y + moved[before];
        const endY = b.y + (moved[after] ?? 0);
        let x = a.x + (b.x - a.x) * across;
        let y = startY + (endY - startY) * down;
        let angle = 0;
        if (local > 0 && local < 1) {
          const arc = Math.sin(Math.PI * local);
          if (travel === 'swarm') {
            x += arc * (seeded(i, 7) - 0.5) * 80;
            y -= arc * seeded(i, 8) * 60;
            angle = arc * (seeded(i, 9) - 0.5);
          } else if (travel === 'tumble') {
            x += arc * (seeded(i, 7) - 0.5) * 140;
            // One or two whole turns either way, so each lands on its feet.
            const turns = (seeded(i, 9) < 0.5 ? -1 : 1) * (1 + (i % 2));
            angle = across * turns * Math.PI * 2;
          }
        }
        stamp(
          x,
          y,
          a.r + (b.r - a.r) * across,
          angle,
          local < 0.5 ? a.colour : b.colour,
        );
      }
      if (shown !== target || Math.abs(lens.wanted - lens.power) > 0.01) {
        schedule();
      }
    };

    const schedule = () => {
      if (!frame && onScreen && !cancelled && (act || scenes.length)) {
        frame = requestAnimationFrame(draw);
      }
    };

    const rebuild = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (cancelled || !llama || !width || !height) {
        return;
      }
      // Follows browser zoom too, so zooming in shows sharper llamas.
      ratio = Math.max(1, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const style = getComputedStyle(canvas);
      sprites = makeSprites(
        llama,
        Object.fromEntries(
          COLOURS.map((name) => [name, style.getPropertyValue(name).trim()]),
        ) as Record<LlamaColour, string>,
      );
      const boxOf = (element: HTMLElement | null) => {
        const corner = canvas.getBoundingClientRect();
        const box = element?.getBoundingClientRect();
        return {
          x: (box?.left ?? 0) - corner.left,
          y: (box?.top ?? 0) - corner.top,
          width: box?.width ?? 0,
          height: box?.height ?? 0,
        };
      };
      const built = build({
        box: { x: 0, y: 0, width, height },
        boxOf,
        fontFamily: style.fontFamily,
        llama,
      });
      act = typeof built === 'function' ? built : undefined;
      const cast = typeof built === 'function' ? [] : built;
      // Scenes share their llamas, so only draw the ones they all have.
      const shared = Math.min(...cast.map(({ llamas }) => llamas.length));
      scenes = cast.map((scene) => ({
        ...scene,
        llamas: scene.llamas.slice(0, shared),
        builtAt: scene.anchor ? boxOf(scene.anchor).y : 0,
      }));
      cancelAnimationFrame(frame);
      draw(performance.now());
    };

    const look = (event: PointerEvent) => {
      const { left, top } = canvas.getBoundingClientRect();
      lens.x = event.clientX - left;
      lens.y = event.clientY - top;
      lens.wanted = 1;
      window.clearTimeout(lens.timer);
      if (event.pointerType !== 'mouse') {
        lens.timer = window.setTimeout(lookAway, TOUCH_LENS_MS);
      }
      schedule();
    };
    const lookAway = () => {
      lens.wanted = 0;
      schedule();
    };

    // Lettering is traced from the heading font, so wait for it.
    const { fontFamily } = getComputedStyle(canvas);
    Promise.all([
      loadLlama(),
      document.fonts.load(`600 100px ${fontFamily}`).catch(() => undefined),
    ])
      .then(([shape]) => {
        llama = shape;
        rebuild();
      })
      .catch(() => undefined);

    const resizing = new ResizeObserver(rebuild);
    resizing.observe(canvas);
    const watching = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });
    watching.observe(canvas);
    const stopListening = position.on('change', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    if (moving && magnify) {
      window.addEventListener('pointermove', look);
      window.addEventListener('pointerdown', look);
      document.documentElement.addEventListener('pointerleave', lookAway);
    }
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(lens.timer);
      resizing.disconnect();
      watching.disconnect();
      stopListening();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
      document.documentElement.removeEventListener('pointerleave', lookAway);
    };
  }, [position, build, moving, magnify, loopFrom]);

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
