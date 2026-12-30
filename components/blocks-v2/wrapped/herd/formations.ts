/** Token names, read off the canvas so llamas follow the design tokens. */
export type LlamaColour =
  | '--data-lead'
  | '--data-lead-soft'
  | '--data-compare'
  | '--data-context';

export type Llama = {
  x: number;
  y: number;
  r: number;
  colour: LlamaColour;
  /** When this llama sets off for here, 0 (first) to 1 (last). */
  order: number;
};

/** Where every llama stands at one moment. Llama 5 stays llama 5 throughout. */
export type Formation = Llama[];

export type Box = { x: number; y: number; width: number; height: number };

const byX = (a: Llama, b: Llama) => a.x - b.x || a.y - b.y;

/** The same every time, so a redraw or a test gives the same picture. */
export const seeded = (index: number, salt = 1) => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

/** Llamas waiting above the box, to rain into the formation after them. */
export const above = (next: Formation, box: Box): Formation =>
  next.map((llama, i) => ({
    ...llama,
    x: llama.x + (seeded(i, 2) - 0.5) * box.width * 0.4,
    y: box.y - seeded(i, 3) * box.height * 0.6 - llama.r * 4,
  }));

/** The same formation, but whoever stood lowest in `previous` leaves first. */
export const lowestFirst = (
  next: Formation,
  previous: Formation,
): Formation => {
  const heights = previous.map((llama) => llama.y);
  const top = Math.min(...heights);
  const reach = Math.max(1, Math.max(...heights) - top);
  return next.map((llama, i) => ({
    ...llama,
    order:
      (1 - ((previous[i]?.y ?? top) - top) / reach) * 0.55 +
      seeded(i, 5) * 0.45,
  }));
};

/** Llamas waiting off both sides of the box, to run into the formation after them. */
export const offstage = (next: Formation, box: Box): Formation =>
  next.map((llama, i) => {
    const away = (0.05 + seeded(i, 2) * 0.35) * box.width;
    return {
      ...llama,
      x: seeded(i, 4) < 0.5 ? box.x - away : box.x + box.width + away,
      y: box.y + box.height * (0.55 + seeded(i, 3) * 0.4),
    };
  });

/**
 * Fills whatever is painted on the canvas with llamas, in the middle of the box.
 * The count rarely fits a grid exactly. Llamas that are being counted each get
 * their own place, which leaves a few places empty. `packed` leaves none empty,
 * and stands the spare llamas behind others.
 */
export const filled = (
  context: CanvasRenderingContext2D,
  count: number,
  box: Box,
  packed = false,
): Formation => {
  const { canvas } = context;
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

  // The widest spacing that still leaves a place for every llama.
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
  const step = packed ? loose : tight;
  const points = pointsAt(step);
  const left = box.x + (box.width - canvas.width) / 2;
  const top = box.y + (box.height - canvas.height) / 2;
  return Array.from({ length: count }, (_, i) => {
    const [x, y] = points[Math.floor((i * points.length) / count)] ?? [0, 0];
    return {
      x: left + x,
      y: top + y,
      r: step * (packed ? 0.5 : 0.42),
      colour: '--data-lead' as const,
      order: seeded(i),
    };
  }).sort(byX);
};

/** Llamas that spell a word, as large as the box allows. */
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
  return filled(context, count, box);
};

export type Month = { days: number; perDay: number };

/** The months with the fewest and the most a day, by index. */
export const extremes = (months: Month[]) => {
  const perDay = months.map((month) => month.perDay);
  return {
    quietest: perDay.indexOf(Math.min(...perDay)),
    busiest: perDay.indexOf(Math.max(...perDay)),
  };
};

/**
 * A pile of llamas per month. A pile is as wide as its month is long and as tall
 * as its average day was busy, so 28 days of December don't look like a slump.
 */
export const monthPiles = (
  months: Month[],
  perLlama: number,
  gap: number,
  box: Box,
): Formation => {
  const days = months.reduce((sum, month) => sum + month.days, 0);
  const { quietest, busiest } = extremes(months);
  const most = months[busiest]?.perDay;
  if (!days || !most) {
    return [];
  }
  const dayWidth = (box.width - gap * (months.length - 1)) / days;
  // The area each llama covers, so that the busiest month fills the box.
  const area = (box.height * perLlama * dayWidth) / most;
  const size = Math.sqrt(area);
  let left = box.x;
  const colourOf = (index: number): LlamaColour => {
    if (index === busiest) {
      return '--data-lead';
    }
    return index === quietest ? '--data-compare' : '--data-lead-soft';
  };
  return months.flatMap((month, index) => {
    const width = month.days * dayWidth;
    const across = Math.max(1, Math.round(width / size));
    const columnWidth = width / across;
    const rowHeight = area / columnWidth;
    const start = left;
    left += width + gap;
    return Array.from({ length: llamasIn(month, perLlama) }, (_, i) => {
      const row = Math.floor(i / across);
      const x = start + ((i % across) + 0.5) * columnWidth;
      return {
        x,
        y: box.y + box.height - (row + 0.5) * rowHeight,
        r: size * 0.42,
        colour: colourOf(index),
        order:
          ((x - box.x) / box.width) * 0.6 +
          (i / llamasIn(month, perLlama)) * 0.4,
      };
    });
  });
};

export const llamasIn = (month: Month, perLlama: number) =>
  Math.round((month.perDay * month.days) / perLlama);
