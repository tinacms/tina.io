import type { LlamaColour } from './formations';

const ICON = '/svg/tina-icon.svg';
/** The icon's viewBox. */
export const LLAMA_ICON = { width: 49, height: 68 };
export const LLAMA_SHAPE = LLAMA_ICON.width / LLAMA_ICON.height;
/** Llamas are this much taller than the space each one gets. */
export const HEIGHT_PER_RADIUS = 2.5;

/** Pixel heights to keep ready, so a small llama isn't shrunk from a big one. */
const SIZES = [12, 24, 48, 96, 192];

let loading: Promise<Path2D> | undefined;

/** The logo llama's outline, read from the icon file once per visit. */
export const loadLlama = () => {
  loading ??= fetch(ICON)
    .then((response) => response.text())
    .then((svg) => {
      const llama = new Path2D();
      svg.replace(/\sd="([^"]+)"/g, (match, d) => {
        llama.addPath(new Path2D(d));
        return match;
      });
      return llama;
    });
  return loading;
};

/** Paints a llama `height` pixels tall with its top left corner at 0,0. */
export const paintLlama = (
  context: CanvasRenderingContext2D,
  llama: Path2D,
  height: number,
  colour: string,
) => {
  context.save();
  context.scale(height / LLAMA_ICON.height, height / LLAMA_ICON.height);
  context.fillStyle = colour;
  context.fill(llama);
  context.restore();
};

export type Sprites = (
  colour: LlamaColour,
  height: number,
) => CanvasImageSource;

/** The same llama, already painted at every size and colour it's drawn in. */
export const makeSprites = (
  llama: Path2D,
  colours: Record<LlamaColour, string>,
): Sprites => {
  const painted = new Map<string, HTMLCanvasElement>();
  return (colour, height) => {
    const size = SIZES.find((s) => s >= height) ?? SIZES[SIZES.length - 1];
    const key = `${colour}${size}`;
    let sprite = painted.get(key);
    if (!sprite) {
      sprite = document.createElement('canvas');
      sprite.width = Math.ceil(size * LLAMA_SHAPE);
      sprite.height = size;
      const context = sprite.getContext('2d');
      if (context) {
        paintLlama(context, llama, size, colours[colour]);
      }
      painted.set(key, sprite);
    }
    return sprite;
  };
};
