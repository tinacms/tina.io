import { type Box, type Formation, filled } from './formations';
import { LLAMA_ICON } from './llama';

/** Every picture the herd can stand in. */
export const HERD_SHAPES = [
  'llama',
  'folder',
  'pencil',
  'picture',
  'globe',
  'speech',
] as const;

export type HerdShape = (typeof HERD_SHAPES)[number];

type Pens = {
  context: CanvasRenderingContext2D;
  /** Runs a drawing that takes away instead of adding. */
  cut: (draw: () => void) => void;
  llama: Path2D;
  fontFamily: string;
};

type Shape = {
  width: number;
  height: number;
  draw: (pens: Pens) => void;
};

/** Gaps have to be wider than a llama or the herd closes them up. */
const GAP = 4.5;

const SHAPES: Record<HerdShape, Shape> = {
  llama: {
    ...LLAMA_ICON,
    draw: ({ context, llama }) => context.fill(llama),
  },
  folder: {
    width: 100,
    height: 80,
    draw: ({ context, cut }) => {
      context.beginPath();
      context.roundRect(0, 0, 44, 30, 7);
      context.roundRect(0, 11, 100, 69, 7);
      context.fill();
      cut(() => context.fillRect(0, 25, 100, GAP));
    },
  },
  pencil: {
    width: 100,
    height: 100,
    draw: ({ context, cut }) => {
      // Drawn lying flat with its point at 0,0, then turned to write.
      context.translate(3, 97);
      context.rotate(-Math.PI / 4);
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(27, -13);
      context.lineTo(112, -13);
      context.arcTo(125, -13, 125, 0, 7);
      context.arcTo(125, 13, 112, 13, 7);
      context.lineTo(27, 13);
      context.fill();
      cut(() => {
        context.fillRect(27, -14, GAP, 28);
        context.fillRect(101, -14, GAP, 28);
      });
    },
  },
  picture: {
    width: 100,
    height: 80,
    draw: ({ context, cut }) => {
      context.beginPath();
      context.roundRect(0, 0, 100, 80, 9);
      context.fill();
      cut(() => {
        context.beginPath();
        context.roundRect(8, 8, 84, 64, 4);
        context.fill();
      });
      context.beginPath();
      context.arc(30, 28, 9, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(13, 67);
      context.lineTo(35, 45);
      context.lineTo(46, 55);
      context.lineTo(66, 32);
      context.lineTo(87, 56);
      context.lineTo(87, 67);
      context.fill();
    },
  },
  globe: {
    width: 100,
    height: 100,
    draw: ({ context, cut }) => {
      const middle = 50;
      context.beginPath();
      context.arc(middle, middle, middle, 0, Math.PI * 2);
      context.fill();
      cut(() => {
        context.lineWidth = GAP * 0.85;
        context.beginPath();
        context.ellipse(middle, middle, 23, middle, 0, 0, Math.PI * 2);
        for (const y of [26, 50, 74]) {
          context.moveTo(0, y);
          context.lineTo(100, y);
        }
        context.moveTo(middle, 0);
        context.lineTo(middle, 100);
        context.stroke();
      });
    },
  },
  speech: {
    width: 100,
    height: 84,
    draw: ({ context, cut, fontFamily }) => {
      context.beginPath();
      context.roundRect(0, 0, 100, 64, 14);
      context.fill();
      context.beginPath();
      context.moveTo(18, 60);
      context.lineTo(18, 84);
      context.lineTo(44, 60);
      context.fill();
      cut(() => {
        context.font = `600 38px ${fontFamily}`;
        context.textAlign = 'center';
        context.textBaseline = 'alphabetic';
        context.fillText('Hola', 50, 45);
      });
    },
  },
};

/** Llamas that stand in the shape of something, as large as the box allows. */
export const standingAs = (
  shape: HerdShape,
  count: number,
  box: Box,
  { llama, fontFamily }: Pick<Pens, 'llama' | 'fontFamily'>,
): Formation => {
  const { width, height, draw } = SHAPES[shape] ?? SHAPES.llama;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context || box.width < 1 || box.height < 1) {
    return [];
  }
  const scale = Math.min(box.width / width, box.height / height);
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  context.scale(scale, scale);
  draw({
    context,
    llama,
    fontFamily,
    cut: (erase) => {
      context.globalCompositeOperation = 'destination-out';
      erase();
      context.globalCompositeOperation = 'source-over';
    },
  });
  return filled(context, count, box, true);
};
