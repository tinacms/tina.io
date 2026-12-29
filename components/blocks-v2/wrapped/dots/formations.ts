/** Token names, read off the canvas so dots follow the design tokens. */
export type DotColour =
  | '--data-lead'
  | '--data-lead-soft'
  | '--data-compare'
  | '--data-context';

export type Dot = {
  x: number;
  y: number;
  r: number;
  colour: DotColour;
  /** When this dot sets off for here, 0 (first) to 1 (last). */
  order: number;
};

/** Where every dot stands at one moment. Dot 5 stays dot 5 in each formation. */
export type Formation = Dot[];

export type Box = { x: number; y: number; width: number; height: number };

const byX = (a: Dot, b: Dot) => a.x - b.x || a.y - b.y;

/** The same every time, so a redraw or a test gives the same picture. */
export const seeded = (index: number, salt = 1) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

/** Dots waiting above the box, to rain into the formation after them. */
export const above = (next: Formation, box: Box): Formation =>
  next.map((dot, i) => ({
    ...dot,
    x: dot.x + (seeded(i, 2) - 0.5) * box.width * 0.4,
    y: box.y - seeded(i, 3) * box.height * 0.6 - dot.r * 4,
  }));

/** Dots that have dropped out of the bottom of the box. */
export const below = (previous: Formation, box: Box): Formation =>
  previous.map((dot, i) => ({
    ...dot,
    x: dot.x + (seeded(i, 4) - 0.5) * box.width * 0.2,
    y: box.y + box.height + dot.r * 4,
    // The lowest dots let go first.
    order: 1 - (dot.y - box.y) / box.height,
  }));

/** Dots that spell a word, as large as the box allows. */
export const lettering = (
  text: string,
  count: number,
  box: Box,
  fontFamily: string,
): Formation => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context || !text || box.width < 1 || box.height < 1) {
    return [];
  }
  const PROBE = 100;
  context.font = `600 ${PROBE}px ${fontFamily}`;
  const probe = context.measureText(text);
  const probeHeight =
    probe.actualBoundingBoxAscent + probe.actualBoundingBoxDescent;
  const scale = Math.min(box.width / probe.width, box.height / probeHeight);
  canvas.width = Math.ceil(probe.width * scale);
  canvas.height = Math.ceil(probeHeight * scale);
  context.font = `600 ${PROBE * scale}px ${fontFamily}`;
  context.fillText(text, 0, probe.actualBoundingBoxAscent * scale);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);

  const pointsAt = (step: number) => {
    const points: [number, number][] = [];
    for (let y = step / 2; y < canvas.height; y += step) {
      for (let x = step / 2; x < canvas.width; x += step) {
        const alpha = (Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3;
        if (data[alpha] > 127) {
          points.push([x, y]);
        }
      }
    }
    return points;
  };

  // The widest spacing that still leaves a place for every dot.
  let tight = 1;
  let loose = canvas.height;
  for (let i = 0; i < 14; i += 1) {
    const middle = (tight + loose) / 2;
    if (pointsAt(middle).length >= count) {
      tight = middle;
    } else {
      loose = middle;
    }
  }
  const points = pointsAt(tight);
  const left = box.x + (box.width - canvas.width) / 2;
  const top = box.y + (box.height - canvas.height) / 2;
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = points[Math.floor((i * points.length) / count)] ?? [0, 0];
    return {
      x: left + x,
      y: top + y,
      r: tight * 0.42,
      colour: '--data-lead' as const,
      order: seeded(i),
    };
  }).sort(byX);
};

export type Month = { days: number; perDay: number; highlight?: boolean };

/**
 * A pile of dots per month. A pile is as wide as its month is long and as tall
 * as its average day was busy, so 28 days of December don't look like a slump.
 */
export const monthPiles = (
  months: Month[],
  perDot: number,
  gap: number,
  box: Box,
): Formation => {
  const days = months.reduce((sum, month) => sum + month.days, 0);
  const busiest = Math.max(...months.map((month) => month.perDay));
  if (!days || !busiest) {
    return [];
  }
  const dayWidth = (box.width - gap * (months.length - 1)) / days;
  // The area each dot covers, so that the busiest month fills the box.
  const area = (box.height * perDot * dayWidth) / busiest;
  const size = Math.sqrt(area);
  let left = box.x;
  return months.flatMap((month) => {
    const width = month.days * dayWidth;
    const across = Math.max(1, Math.round(width / size));
    const columnWidth = width / across;
    const rowHeight = area / columnWidth;
    const start = left;
    left += width + gap;
    return Array.from({ length: dotsIn(month, perDot) }, (_, i) => {
      const row = Math.floor(i / across);
      const x = start + ((i % across) + 0.5) * columnWidth;
      return {
        x,
        y: box.y + box.height - (row + 0.5) * rowHeight,
        r: size * 0.42,
        colour: month.highlight
          ? ('--data-lead' as const)
          : ('--data-lead-soft' as const),
        order:
          ((x - box.x) / box.width) * 0.6 + (i / dotsIn(month, perDot)) * 0.4,
      };
    });
  });
};

export const dotsIn = (month: Month, perDot: number) =>
  Math.round((month.perDay * month.days) / perDot);

/** Balls packed into a jar from the bottom, `fill` of the way up at `fullAt`. */
export const packed = (
  count: number,
  fullAt: number,
  fill: number,
  colour: DotColour,
  jar: Box,
): Formation => {
  if (jar.width < 1 || jar.height < 1 || !fullAt) {
    return [];
  }
  // Rows nest into each other, so each is this much of a ball higher.
  const NEST = Math.sqrt(3) / 2;
  const ideal = Math.sqrt((jar.width * jar.height * fill) / (fullAt * NEST));
  const across = Math.max(2, Math.round(jar.width / ideal - 0.5));
  const size = jar.width / (across + 0.5);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / across);
    return {
      x: jar.x + ((i % across) + 0.5 + (row % 2) / 2) * size,
      y: jar.y + jar.height - size / 2 - row * size * NEST,
      r: size * 0.47,
      colour,
      order: i / count,
    };
  });
};
