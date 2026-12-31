import {
  animate,
  type MotionValue,
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { BAND } from '@/component/styles/data';
import {
  BODY,
  CARD_TITLE,
  LABEL,
  ON_DARK,
  SURFACE,
} from '@/component/styles/typography';
import { BrandLogo, brandMark, hasLogo } from '@/component/ui/BrandLogo';
import { cn } from '@/lib/utils';
import { useMotionAllowed } from '@/utils/useMotionAllowed';
import { formatValue } from '../format';
import { useReveal } from '../motion/useReveal';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import type { RaceData, SceneProps } from '../types';
import { CAR_HEIGHT, CAR_LENGTH, carPainter } from './raceCar';

type Row = NonNullable<RaceData['rows']>[number];

const ARRIVE_SECONDS = 1.4;
/** How long the first line-up holds before the second half is driven. */
const HOLD_MS = 2400;
const DRIVE_SECONDS = 2.6;
/** Pixels a second the road goes by, for a car of the drawn size. */
const SPEED = 900;
const KERB = 12;
/** The share of the road's width a car may take, and its limits in pixels. */
const CAR_SHARE = 0.17;
const CAR_LIMITS = [92, 260];
const DESKTOP = 768;
/** Room for a car's number and name in front of it. */
const LABEL_ROOM = { phone: 96, desktop: 230 };

const ROAD = '#2a2944';
const KERB_COLOURS = ['#ffffff', '#ec4815'];

/** The road, measured for the width it has. Everything on it comes from here. */
const measure = (width: number, lanes: number, highest: number) => {
  const length = Math.min(
    CAR_LIMITS[1],
    Math.max(CAR_LIMITS[0], width * CAR_SHARE),
  );
  const scale = length / CAR_LENGTH;
  const lane = Math.max(68, length * 0.45);
  // The top driver's head is over the kerb.
  const top = Math.max(0, CAR_HEIGHT * scale - lane * 0.8) + 8;
  const room = width < DESKTOP ? LABEL_ROOM.phone : LABEL_ROOM.desktop;
  const margin = width < DESKTOP ? 8 : 48;
  const perPoint = Math.max(1, width - length - room - margin) / highest;
  return {
    scale,
    lane,
    top,
    height: top + KERB * 2 + lane * lanes,
    /** Where a car's nose is. The gaps between cars are to scale. */
    nose: (value: number) => margin + length + value * perPoint,
    /** Where a lane's wheels touch the road. */
    ground: (i: number) => top + KERB + lane * (i + 0.86),
  };
};

/**
 * Each row is a llama in a convertible, as far along as its number. They line
 * up for the first period, then drive to where the second one leaves them. The
 * reader can go back and forth between the two.
 */
export const Race = ({ stat, data }: SceneProps<RaceData>) => {
  const { ref: track, revealed } = useReveal<HTMLDivElement>(0.4);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLUListElement>(null);
  const moving = useMotionAllowed();
  const rows = data.rows ?? [];
  const periods = [data.beforeName, data.afterName];
  const [period, setPeriod] = useState(1);
  const waiting = useRef<ReturnType<typeof setTimeout>>();
  /** 0 is the first period's order, 1 the second's. */
  const driven = useMotionValue(1);
  /** 0 is off the left of the screen, 1 in place. */
  const arrived = useMotionValue(1);

  // The first look plays the whole race.
  useEffect(() => {
    clearTimeout(waiting.current);
    if (!moving) {
      arrived.set(1);
      return;
    }
    if (!revealed) {
      arrived.set(0);
      driven.set(0);
      setPeriod(0);
      return;
    }
    if (arrived.get() === 1) {
      return;
    }
    const controls = animate(arrived, 1, {
      duration: ARRIVE_SECONDS,
      ease: 'easeOut',
    });
    waiting.current = setTimeout(() => setPeriod(1), HOLD_MS);
    return () => {
      controls.stop();
      clearTimeout(waiting.current);
    };
  }, [moving, revealed, arrived, driven]);

  useEffect(() => {
    if (!moving) {
      driven.set(period);
      return;
    }
    const controls = animate(driven, period, {
      duration: DRIVE_SECONDS,
      ease: 'easeInOut',
    });
    return () => controls.stop();
  }, [period, moving, driven]);

  // The editor hands over new rows on every render, so compare what's in them.
  const entries = JSON.stringify(
    rows.map(({ label, before = 0, after = 0, highlight }) => ({
      label,
      before,
      after,
      highlight,
    })),
  );

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) {
      return;
    }
    const cars: Row[] = JSON.parse(entries);
    const highest = Math.max(
      1,
      ...cars.flatMap(({ before = 0, after = 0 }) => [before, after]),
    );
    const badges = cars.map(({ label }) => {
      const src = brandMark(label);
      if (!src) {
        return undefined;
      }
      const badge = new Image();
      badge.src = src;
      badge.onload = () => draw();
      return badge;
    });
    let paintCar: ReturnType<typeof carPainter> | undefined;
    let road = measure(element.clientWidth, cars.length, highest);
    let seconds = 0;
    let last = 0;
    let frame = 0;
    let cancelled = false;

    const resize = () => {
      const width = element.clientWidth;
      road = measure(width, cars.length, highest);
      const density = Math.min(2, window.devicePixelRatio || 1);
      element.style.height = `${road.height}px`;
      element.width = Math.round(width * density);
      element.height = Math.round(road.height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      draw();
    };

    const draw = () => {
      const width = element.clientWidth;
      const { scale, lane, top, height, nose, ground } = road;
      const passed = seconds * SPEED * scale;
      context.clearRect(0, 0, width, height);
      context.fillStyle = ROAD;
      context.fillRect(0, top, width, height - top);
      const block = 96 * Math.max(0.45, scale);
      for (const y of [top, height - KERB]) {
        for (let i = -2; i < width / block + 1; i += 1) {
          context.fillStyle = KERB_COLOURS[Math.abs(i) % 2];
          context.fillRect(
            i * block - (passed % (block * 2)) + block,
            y,
            block,
            KERB,
          );
        }
      }
      const dash = 170 * Math.max(0.45, scale);
      context.fillStyle = 'rgb(255 255 255 / 0.35)';
      for (let i = 1; i < cars.length; i += 1) {
        for (let x = -(passed % dash); x < width; x += dash) {
          context.fillRect(x, top + KERB + lane * i - 2, dash * 0.53, 4);
        }
      }

      const going = driven.get();
      const entered = arrived.get();
      cars.forEach(({ before = 0, after = 0, highlight }, i) => {
        const late = Math.min(1, Math.max(0, entered * 1.4 - i * 0.13));
        const place = nose(before + (after - before) * going);
        const sway = Math.sin(seconds * 4 + i * 2) * 4 * scale;
        const front =
          place * late + sway - CAR_LENGTH * scale * 1.3 * (1 - late);
        const back = front - CAR_LENGTH * scale;
        // Speed lines: where it has come from.
        context.fillStyle = `rgb(255 255 255 / ${highlight ? 0.16 : 0.08})`;
        context.fillRect(
          0,
          ground(i) - 56 * scale,
          Math.max(0, back),
          32 * scale,
        );
        if (paintCar) {
          context.save();
          context.translate(back, ground(i));
          context.scale(scale, scale);
          paintCar(
            context,
            i,
            seconds,
            highlight ? 12 * Math.sin(going * Math.PI) + 6 * going : 0,
            badges[i],
          );
          context.restore();
        }
        const label = labels.current?.children[i] as HTMLElement | undefined;
        if (label) {
          label.style.transform = `translate(${front + 14}px, ${ground(i) - lane * 0.4}px) translateY(-50%)`;
          label.style.opacity = `${late}`;
        }
      });
    };

    const tick = (now: number) => {
      seconds += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(element);
    const watching = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (!entry.isIntersecting) {
          return;
        }
        if (!paintCar) {
          import('@/component/ui/tina/clips').then(({ TinaLlama }) => {
            if (!cancelled) {
              paintCar = carPainter(TinaLlama);
              draw();
            }
          });
        }
        if (moving) {
          last = performance.now();
          frame = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '200px' },
    );
    watching.observe(element);
    const stopDriven = moving ? undefined : driven.on('change', draw);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      watching.disconnect();
      stopDriven?.();
    };
  }, [entries, moving, driven, arrived]);

  return (
    <section
      className={cn(
        BAND.night,
        ON_DARK,
        'relative w-full overflow-hidden py-16 lg:py-24',
      )}
    >
      <SceneHeading data={stat} className="px-4" />
      <figure className="flex flex-col gap-6 pt-12 lg:pt-16">
        <figcaption className="flex flex-col items-center gap-4 px-4 text-center">
          <span
            className={CARD_TITLE}
            data-tina-field={tinaField(data as never, 'title')}
          >
            {data.title}
          </span>
          <span className="flex flex-wrap justify-center gap-2">
            {periods.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={i === period}
                onClick={() => {
                  clearTimeout(waiting.current);
                  setPeriod(i);
                }}
                className={cn(
                  FOCUS_RING,
                  'min-h-11 cursor-pointer rounded-full border border-white/40 px-5 py-1 transition-colors',
                  i === period ? SURFACE.sticker : 'hover:bg-white/10',
                )}
              >
                <span className={LABEL}>{name}</span>
              </button>
            ))}
          </span>
        </figcaption>
        <div ref={track} className="relative w-full">
          <div aria-hidden="true">
            <canvas ref={canvas} className="block h-80 w-full lg:h-[34rem]" />
          </div>
          <ul ref={labels}>
            {rows.map((row) => (
              <Driver
                key={row.label}
                row={row}
                unit={data.unit}
                driven={driven}
              />
            ))}
          </ul>
        </div>
      </figure>
      <SceneFootnote
        data={stat}
        onDark
        className="pt-12"
        table={{
          name: data.takeaway,
          unit: data.unit,
          headings: ['Host', data.beforeName, data.afterName],
          rows: rows.map((row) => [row.label, row.before, row.after]),
        }}
      />
    </section>
  );
};

/** A car's number and whose it is. The canvas moves it along with the car. */
const Driver = ({
  row,
  unit,
  driven,
}: {
  row: Row;
  unit?: string;
  driven: MotionValue<number>;
}) => {
  const { label = '', before = 0, after = 0, highlight } = row;
  const figure = useTransform(driven, (going) =>
    formatValue(Math.round(before + (after - before) * going), unit),
  );
  const changed = useTransform(driven, [0.85, 1], [0, 1]);
  const change = Math.abs(after - before);
  return (
    <li
      className="absolute left-0 top-0 flex flex-col items-start gap-0.5 whitespace-nowrap"
      data-tina-field={tinaField(row as never, 'label')}
    >
      <span className="flex items-center gap-2">
        <motion.span className={CARD_TITLE}>{figure}</motion.span>
        {highlight && (
          <motion.span
            className={`${SURFACE.sticker} hidden rounded-full px-2.5 py-0.5 sm:block`}
            style={{ opacity: changed }}
          >
            <span className={LABEL}>
              {after < before ? 'down' : 'up'} {formatValue(change, unit)}
            </span>
          </motion.span>
        )}
      </span>
      {hasLogo(label) ? (
        <BrandLogo name={label} onDark className="h-auto w-16 md:w-28" />
      ) : (
        <span className={BODY}>{label}</span>
      )}
    </li>
  );
};
