/** A country's edges: rings of longitude, latitude, longitude, latitude… */
export type Outline = number[][];

/** Natural Earth's countries at 1:110m, which are in the public domain. */
const FILE = '/country-outlines.json';

/** How far outside its country a coastal city may land, in degrees. */
const COAST = 3;

let loading: Promise<Outline[]> | undefined;
export const loadOutlines = () => {
  loading ??= fetch(FILE).then((response) => response.json());
  return loading;
};

/** Counts the edges that a line going east from the point crosses. */
const isInside = (ring: number[], longitude: number, latitude: number) => {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const [x, y, px, py] = [ring[i], ring[i + 1], ring[j], ring[j + 1]];
    if (
      y > latitude !== py > latitude &&
      longitude < ((px - x) * (latitude - y)) / (py - y) + x
    ) {
      inside = !inside;
    }
  }
  return inside;
};

const distance = (outline: Outline, longitude: number, latitude: number) => {
  let nearest = Number.POSITIVE_INFINITY;
  const squash = Math.cos((latitude * Math.PI) / 180);
  for (const ring of outline) {
    for (let i = 0; i < ring.length; i += 2) {
      const across = (ring[i] - longitude) * squash;
      nearest = Math.min(nearest, Math.hypot(across, ring[i + 1] - latitude));
    }
  }
  return nearest;
};

/**
 * The country at a point. The outlines are coarse, so a city on the coast can
 * be just off it: within `slack` degrees, the nearest country counts.
 */
export const countryAt = (
  outlines: Outline[],
  longitude: number,
  latitude: number,
  slack = COAST,
): Outline | undefined => {
  const exact = outlines.find((outline) =>
    outline.some((ring) => isInside(ring, longitude, latitude)),
  );
  if (exact || !slack) {
    return exact;
  }
  let nearest: Outline | undefined;
  let best = slack;
  for (const outline of outlines) {
    const away = distance(outline, longitude, latitude);
    if (away < best) {
      best = away;
      nearest = outline;
    }
  }
  return nearest;
};
