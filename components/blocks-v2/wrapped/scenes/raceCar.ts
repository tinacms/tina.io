import type { TinaLlama as Rig } from '@/component/ui/tina/clips';

/** Drawn at this size, nose to the right, with the wheels on y = 0. */
export const CAR_LENGTH = 340;
/** From the road to the tip of an ear. */
export const CAR_HEIGHT = 230;

const DARK = '#0c0b18';
const WHITE = '#ffffff';
const LLAMA = '#ec4815';
const FAR_LEG = '#cf3d13';
const LAMP = '#fde047';
const LENS = '#85c5fe';

type Livery = { paint: string; trim: string; scarf: string };
/** One per lane, from the top. */
export const LIVERIES: Livery[] = [
  { paint: '#ffffff', trim: '#c9cbe0', scarf: '#0574e4' },
  { paint: '#f6821f', trim: '#c75b06', scarf: '#fde047' },
  { paint: '#99e9cb', trim: '#5fc2a0', scarf: '#ffffff' },
  { paint: '#85c5fe', trim: '#4f97dc', scarf: '#ffd3c1' },
];

const BODY =
  'M8 -22 L4 -58 Q5 -70 22 -72 L104 -74 Q116 -74 122 -66 L236 -66 Q286 -66 318 -52 Q340 -44 339 -20 Q339 -14 330 -14 L18 -14 Q9 -14 8 -22Z';
const SILL = 'M6 -38 L338 -34 Q340 -14 330 -14 L18 -14 Q9 -14 8 -22Z';
const SPOILER =
  'M-8 -98 L38 -98 L38 -88 L26 -88 L30 -70 L16 -70 L12 -88 L-8 -88Z';

/** Where her feet are and how tall she is. The door hides all below it. */
const SEAT = { x: 146, y: 38, height: 262 };
const RIG_HEIGHT = 254;
const RIG_FEET = [91.5, 253.7];

type Context = CanvasRenderingContext2D;
type Point = [number, number];

const disc = (c: Context, x: number, y: number, r: number, colour: string) => {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
const stroke = (c: Context, points: Point[], width: number, colour: string) => {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  // The first lineTo of a path starts it.
  for (const [x, y] of points) {
    c.lineTo(x, y);
  }
  c.stroke();
};

/**
 * Draws a llama in a convertible. Pass the rig once it has loaded; the badge
 * is the driver's sponsor, if it has a logo.
 */
export const carPainter = (rig: typeof Rig) => {
  // The rig works out her shape as SVG paths, which a canvas can fill.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const llama = rig.stage(svg, { vb: [0, 0, 1, 1], ground: false } as never);

  return (
    c: Context,
    lane: number,
    seconds: number,
    lean: number,
    badge?: HTMLImageElement,
  ) => {
    const { paint, trim, scarf } = LIVERIES[lane % LIVERIES.length];
    const phase = (speed: number, shift = 0) =>
      Math.sin(seconds * speed + lane + shift);

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.fillStyle = 'rgb(12 11 24 / 0.45)';
    c.beginPath();
    c.ellipse(170, 2, 180, 9, 0, 0, Math.PI * 2);
    c.fill();
    c.translate(0, phase(19) * 1.6);

    // Her scarf streams out behind her.
    stroke(
      c,
      Array.from({ length: 6 }, (_, i) => [
        178 - i * 21,
        -122 + (i ? phase(17, -i * 1.3) * (3 + i * 3) : 0),
      ]),
      15,
      scarf,
    );

    const pose = {
      neck: { r: 5 + lean + phase(6) * 1.6 },
      h: { r: -4 - lean * 0.7 + phase(6, 1) * 2 },
      e: { r: -26 + phase(23) * 7 },
      e2: { r: -34 + phase(21) * 7 },
    };
    const bones = rig.render(llama, pose) as Record<string, number[]>;
    const scale = SEAT.height / RIG_HEIGHT;
    c.save();
    c.beginPath();
    c.rect(-60, -CAR_LENGTH, 460, CAR_LENGTH - 66);
    c.clip();
    c.translate(SEAT.x, SEAT.y);
    c.scale(scale, scale);
    c.translate(-RIG_FEET[0], -RIG_FEET[1]);
    for (const [part, colour] of [
      [llama.ff, FAR_LEG],
      [llama.fh, FAR_LEG],
      [llama.e2, LLAMA],
      [llama.main, LLAMA],
    ] as [SVGPathElement, string][]) {
      c.fillStyle = colour;
      c.fill(new Path2D(part.getAttribute('d') ?? ''));
    }
    c.restore();

    // Her front legs part here. The seat would hide it.
    disc(c, 210, -78, 15, LLAMA);

    // The scarf's knot and the goggles follow her head.
    const on = (bone: string, x: number, y: number): Point => {
      const m = bones[bone];
      return [
        SEAT.x + (m[0] * x + m[2] * y + m[4] - RIG_FEET[0]) * scale,
        SEAT.y + (m[1] * x + m[3] * y + m[5] - RIG_FEET[1]) * scale,
      ];
    };
    stroke(c, [on('neck', 128, 84), on('neck', 152, 88)], 17, scarf);
    const eye = on('h', 163, 26);
    stroke(c, [on('h', 143, 24), eye], 6, DARK);
    disc(c, ...eye, 11.5, DARK);
    disc(c, ...eye, 7.5, LENS);
    disc(c, eye[0] + 2.5, eye[1] - 2.5, 2.4, WHITE);

    // The wheel, one leg on it, and the windscreen.
    stroke(
      c,
      [
        [214, -94],
        [232, -62],
      ],
      7,
      DARK,
    );
    c.strokeStyle = LLAMA;
    c.lineWidth = 17;
    c.beginPath();
    c.moveTo(184, -58);
    c.quadraticCurveTo(200, -62, 219, -82);
    c.stroke();
    stroke(
      c,
      [
        [246, -66],
        [226, -108],
      ],
      7,
      'rgb(220 238 255 / 0.85)',
    );

    for (const [path, colour] of [
      [BODY, paint],
      [SILL, trim],
      [SPOILER, trim],
    ]) {
      c.fillStyle = colour;
      c.fill(new Path2D(path));
    }
    c.fillStyle = LAMP;
    c.beginPath();
    c.ellipse(326, -42, 8, 10, 0.3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = LLAMA;
    c.fillRect(3, -54, 9, 14);

    if (badge?.complete && badge.naturalWidth) {
      disc(c, 172, -44, 25, WHITE);
      const fit = 30 / Math.max(badge.naturalWidth, badge.naturalHeight);
      const width = badge.naturalWidth * fit;
      const height = badge.naturalHeight * fit;
      c.drawImage(badge, 172 - width / 2, -44 - height / 2, width, height);
    }

    for (const x of [72, 268]) {
      disc(c, x, -24, 27, DARK);
      disc(c, x, -24, 13, WHITE);
      for (let i = 0; i < 3; i += 1) {
        const angle = seconds * 15 + (i * Math.PI * 2) / 3;
        stroke(
          c,
          [
            [x, -24],
            [x + Math.cos(angle) * 13, -24 + Math.sin(angle) * 13],
          ],
          5,
          DARK,
        );
      }
    }
    c.restore();
  };
};
