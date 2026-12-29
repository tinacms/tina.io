import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { tinaField } from 'tinacms/dist/react';
import { FOCUS_RING } from '@/component/styles/buttons';
import { DATA } from '@/component/styles/data';
import {
  BODY_MUTED,
  CAPTION,
  LABEL,
  SURFACE,
} from '@/component/styles/typography';
import { cn } from '@/lib/utils';
import { formatValue, percentOf } from '../format';
import type { GlobeData } from './types';

const LazyGlobe = lazy(() => import('@/component/ui/Globe'));

/** The globe is a large download, so phones and tablets get the list alone. */
const GLOBE_QUERY = '(min-width: 1024px)';

/**
 * Countries ranked by share, next to the site's globe. Choosing a country, in
 * the list or on the globe, turns the globe to its top city.
 */
export const GlobeRanking = ({ data }: { data: GlobeData }) => {
  const places = data.places ?? [];
  const [active, setActive] = useState(0);
  const [showGlobe, setShowGlobe] = useState(false);
  const globeRef = useRef<HTMLDivElement>(null);
  const max = Math.max(1, ...places.map((place) => place.value ?? 0));
  const chosen = places[active];

  // The globe rebuilds its markers when this changes, so keep it stable.
  const markers = useMemo(
    () =>
      (data.places ?? []).map((place) => ({
        markerLAT: place.latitude,
        markerLONG: place.longitude,
      })),
    [data.places],
  );

  useEffect(() => {
    if (!globeRef.current || !window.matchMedia(GLOBE_QUERY).matches) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowGlobe(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(globeRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2">
      <div ref={globeRef} className="relative hidden lg:block">
        <div className="flex h-[43.75rem] items-center justify-center">
          {showGlobe && (
            <Suspense
              fallback={<p className={BODY_MUTED}>Loading the globe…</p>}
            >
              <LazyGlobe
                activeGlobeId={active}
                cardItems={markers}
                onSelect={setActive}
                realCoordinates
              />
            </Suspense>
          )}
        </div>
        {chosen && (
          <p
            aria-live="polite"
            className={`${SURFACE.brand} absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1`}
          >
            <span className={LABEL}>
              Top city in {chosen.country}: {chosen.city}
            </span>
          </p>
        )}
      </div>
      <ol className="flex flex-col gap-1">
        <li className={`${BODY_MUTED} hidden px-3 pb-2 lg:block`}>
          Choose a country to find its top city on the globe
        </li>
        {places.map((place, i) => (
          <li key={place.country}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              data-tina-field={tinaField(place as never, 'country')}
              className={cn(
                FOCUS_RING,
                'grid w-full grid-cols-[9rem_1fr] items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                i === active ? SURFACE.brand : 'hover:bg-slate-100',
              )}
            >
              <span className="flex flex-col">
                <span className={LABEL}>{place.country}</span>
                <span className={CAPTION}>{place.city}</span>
              </span>
              <span className="flex items-center gap-2 pr-10">
                <span
                  aria-hidden="true"
                  className={cn(
                    i === active ? DATA.lead : DATA.compare,
                    'h-4 shrink-0 rounded-r bg-current',
                  )}
                  style={{ width: percentOf(place.value, max) }}
                />
                <span className={CAPTION}>
                  {formatValue(place.value, data.unit)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};
