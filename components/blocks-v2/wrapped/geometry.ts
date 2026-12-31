import { seeded } from './herd/formations';

/** Sites stay in this much of the sky, clear of the ground. */
const SKY = 0.95;

/** The server and the browser have to write the same style. */
const rounded = (value: number) => Math.round(value * 10) / 10;

type Spot = { x: number; y: number };

/**
 * Places in the sky for `count` sites, in percent, leaving the middle free for
 * the words. Uses the coarsest grid with enough room, so they spread evenly.
 */
export const skySpots = (
  count: number,
  middle: { width: number; from: number; to: number },
  shape: number,
): Spot[] => {
  for (let columns = 4; columns < 40; columns += 1) {
    const rows = Math.max(2, Math.round(columns * shape));
    const spots: Spot[] = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const x = ((column + 0.5) / columns) * 100;
        const y = ((row + 0.5) / rows) * 100;
        const inMiddle =
          Math.abs(x - 50) < middle.width / 2 &&
          y > middle.from &&
          y < middle.to;
        if (!inMiddle) {
          spots.push({ x, y });
        }
      }
    }
    if (spots.length >= count) {
      const jitterX = 26 / columns;
      const jitterY = 34 / rows;
      return Array.from({ length: count }, (_, i) => {
        const spot = spots[Math.floor((i * spots.length) / count)];
        return {
          x: rounded(spot.x + (seeded(i, 11) - 0.5) * jitterX),
          y: rounded((spot.y + (seeded(i, 12) - 0.5) * jitterY) * SKY),
        };
      });
    }
  }
  return [];
};

/**
 * Where everyone in a crowd stands, in percent, back row first. Rows at the
 * back are closer together and their people smaller.
 */
export const crowdSpots = (count: number, columns: number) => {
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const near = rows > 1 ? row / (rows - 1) : 1;
    const shift = row % 2 ? 0.75 : 0.25;
    const spread = 0.86 + near * 0.14;
    const across =
      ((i % columns) + shift + (seeded(i, 22) - 0.5) * 0.35) / columns;
    return {
      x: rounded((0.5 + (across - 0.5) * spread) * 100),
      y: rounded(26 + 74 * near ** 1.25),
      scale: rounded(0.7 + near * 0.6),
    };
  });
};

/** Roughly how wide a word is, in letters. Square scripts count double. */
export const textUnits = (text: string) =>
  Array.from(text).reduce(
    (units, letter) =>
      units + (/[\u1100-\u11ff\u2e80-\ud7af]/.test(letter) ? 1.7 : 1),
    0,
  );

/** Width divided by height. */
export const DESKTOP_SHAPE = 16 / 10;
export const PHONE_SHAPE = 9 / 19;

/**
 * How wide the phone is next to the desktop, in percent, for the two screens'
 * areas to match the two shares.
 */
export const phoneWidth = (desktop: number, phone: number) =>
  desktop
    ? Math.sqrt((phone / desktop) * (PHONE_SHAPE / DESKTOP_SHAPE)) * 100
    : 0;
