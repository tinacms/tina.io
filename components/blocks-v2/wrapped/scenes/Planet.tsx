import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { BAND, DATA } from '@/component/styles/data';
import {
  CAPTION,
  CARD_TITLE,
  LABEL,
  ON_DARK,
  SUB_HEADING,
  SURFACE,
} from '@/component/styles/typography';
import { TinaClip, type TinaClipId } from '@/component/ui/tina/TinaClip';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../format';
import { useTour } from '../motion/useTour';
import { SceneFootnote } from '../parts/SceneFootnote';
import { SceneHeading } from '../parts/SceneHeading';
import { StepButtons } from '../parts/StepButtons';
import { TourButton } from '../parts/TourButton';
import type { PlanetData, SceneProps } from '../types';

const LazyEarth = lazy(() => import('./Earth'));

/**
 * The planet with its top countries on either side. It tours them by itself,
 * staying in each until her scene there ends, until the reader picks one in
 * the list or on the planet, or turns the planet.
 */
export const Planet = ({ stat, data }: SceneProps<PlanetData>) => {
  const section = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const places = data.places ?? [];
  const { active, moving, playing, pick, step, stop, advance, toggle } =
    useTour(section, places.length);
  /** Picking a country turns the planet back to it, even the same one again. */
  const [picks, setPicks] = useState(0);
  const pickPlace = (index: number) => {
    pick(index);
    setPicks((count) => count + 1);
  };
  const max = Math.max(1, ...places.map((place) => place.value ?? 0));
  const half = Math.ceil(places.length / 2);
  const chosen = places[active];

  useEffect(() => {
    if (!section.current) {
      return;
    }
    const loading = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      { rootMargin: '400px' },
    );
    loading.observe(section.current);
    return () => loading.disconnect();
  }, []);

  const list = (from: number, to: number, mirrored: boolean) => (
    <ol className="flex flex-col gap-1" start={from + 1}>
      {places.slice(from, to).map((place, i) => (
        <li key={place.country}>
          <button
            type="button"
            aria-pressed={from + i === active}
            onClick={() => pickPlace(from + i)}
            data-tina-field={tinaField(place as never, 'country')}
            className={cn(
              FOCUS_RING,
              'flex w-full cursor-pointer flex-col gap-1 rounded-lg px-3 py-2 text-left transition-colors duration-500',
              mirrored && 'lg:items-end lg:text-right',
              from + i === active ? SURFACE.brand : 'hover:bg-white/10',
            )}
          >
            <span
              className={cn(
                'flex w-full items-baseline justify-between gap-3',
                mirrored && 'lg:flex-row-reverse',
              )}
            >
              <span className={LABEL}>
                #{place.rank ?? from + i + 1} {place.country}
              </span>
              <span className={LABEL}>
                {formatValue(place.value ?? 0, data.unit)}
              </span>
            </span>
            <span
              aria-hidden="true"
              className={cn(
                from + i === active ? DATA.lead : DATA.compare,
                'block h-2 rounded-full bg-current transition-colors duration-500',
              )}
              style={{ width: percentOf(place.value, max) }}
            />
          </button>
          {place.note && (
            <p
              className={cn(CAPTION, 'px-3 pt-1', mirrored && 'lg:text-right')}
              data-tina-field={tinaField(place as never, 'note')}
            >
              {place.note}
            </p>
          )}
        </li>
      ))}
    </ol>
  );

  return (
    <section
      ref={section}
      className={cn(
        BAND.night,
        ON_DARK,
        'relative w-full overflow-hidden py-16 lg:pt-10',
      )}
    >
      <Stars />
      <SceneHeading data={stat} className="relative px-4" />
      {moving && (
        <div className="relative z-10 flex justify-center pt-2">
          <TourButton playing={playing} what="tour" onClick={toggle} />
        </div>
      )}
      <div className="relative mx-auto grid max-w-[90rem] items-center gap-6 px-4 md:px-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)_minmax(0,1fr)]">
        <div className="relative lg:order-2">
          <div className="h-[34rem] pb-64 lg:h-[44rem] lg:pb-60">
            {near && (
              <Suspense fallback={null}>
                <LazyEarth
                  places={places}
                  active={active}
                  picks={picks}
                  onPick={pickPlace}
                  onTurn={stop}
                />
              </Suspense>
            )}
          </div>
          {!moving && (
            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-72 items-center justify-between lg:h-[29rem]">
              <StepButtons what="country" onStep={step} />
            </div>
          )}
          {chosen && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center justify-center gap-2 lg:flex-row lg:items-end lg:gap-6">
              <TinaClip
                clip={(chosen.clip as TinaClipId) || 'wave'}
                onEnd={advance}
                className="aspect-[440/312] w-64 lg:w-[23rem]"
              />
              {/* Outside the words that swap, so screen readers hear them. */}
              <div aria-live={playing ? 'off' : 'polite'}>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={chosen.country}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="flex w-56 flex-col text-center lg:pb-4 lg:text-left"
                  >
                    <span className={CAPTION}>Top city, {chosen.country}</span>
                    <span className={CARD_TITLE}>{chosen.city}</span>
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
        <div className="lg:order-1">{list(0, half, true)}</div>
        <div className="lg:order-3">{list(half, places.length, false)}</div>
      </div>
      <div className="relative flex flex-col items-center gap-1 px-4 pb-8 pt-10 text-center">
        <p
          className={SUB_HEADING}
          data-tina-field={tinaField(data as never, 'takeaway')}
        >
          {data.takeaway}
        </p>
      </div>
      <SceneFootnote data={stat} onDark />
    </section>
  );
};

const STARS = Array.from({ length: 90 }, (_, i) => ({
  id: `star-${i}`,
  left: `${(i * 61.8) % 100}%`,
  top: `${(i * 37.3) % 100}%`,
  size: i % 7 === 0 ? 'size-1' : 'size-0.5',
}));

const Stars = () => (
  <div aria-hidden="true" className="absolute inset-0">
    {STARS.map(({ id, left, top, size }) => (
      <span
        key={id}
        className={cn('absolute rounded-full bg-white/50', size)}
        style={{ left, top }}
      />
    ))}
  </div>
);
