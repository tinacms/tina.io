// Spain: a guitar on her back, a rose in her teeth, and a flamenco stamp.
import {
  APART,
  add,
  attach,
  box,
  bump,
  DRAW,
  frontLeg,
  GROUND,
  INK,
  line,
  make,
  mod,
  oval,
  place,
  scene,
  shape,
  sync,
  world,
} from './shared';

DRAW.guitarStrap = (g) => {
  // over her back from the end of the guitar, and across the front of her neck
  line(g, 'M36 168C31 152 33 138 42 126', INK.dark, 8, 'strap');
  line(g, 'M121 106C134 118 152 127 172 129', INK.dark, 8, 'strap');
  line(g, 'M126 110C138 119 152 125 168 127', INK.red, 2, 'strap stitching');
};
DRAW.guitar = (g) => {
  // lies along +x: the body is round 0,0 and the head is at x 128
  box(g, 34, -5.5, 74, 11, 2, INK.dark, 'neck');
  for (const x of [50, 62, 73, 83, 92]) {
    line(g, `M${x}-4.6L${x} 4.6`, INK.shade, 1.3, 'fret');
  }
  shape(g, 'M106-8L128-10L131 0L128 10L106 8Z', INK.brown, 'head');
  for (const x of [112, 121]) {
    for (const y of [-11.5, 11.5]) {
      oval(g, x, y, 2.6, 2.6, INK.cream, 'tuning peg');
    }
  }
  const outline =
    'M-42 0C-42-30-14-35 0-23C10-31 38-27 38 0C38 27 10 31 0 23C-14 35-42 30-42 0Z';
  shape(g, outline, '#f5bf6b', 'guitar body');
  line(g, outline, INK.brown, 4, 'guitar edge');
  oval(g, 13, 0, 12, 12, INK.red, 'rosette');
  oval(g, 13, 0, 9, 9, INK.dark, 'sound hole');
  box(g, -25, -11, 6, 22, 2, INK.dark, 'bridge');
  g.strings = [-3, 0, 3].map((y) =>
    line(g, `M-22 ${y}L108 ${y}`, INK.white, 1, 'string'),
  );
};
DRAW.rose = (g) => {
  // the stem runs across her mouth, the flower is out in front
  line(g, 'M-15 8C-4 5 8 0 22-6', INK.green, 3.4, 'stem');
  shape(g, 'M8 2C12 12 22 12 26 7C20 3 14 0 8 2Z', INK.green, 'leaf');
  shape(g, 'M-6 6C-6 15 0 19 6 17C5 10 0 6-6 6Z', INK.green, 'leaf');
  shape(
    g,
    'M20-6C16-20 26-30 36-27C47-29 54-17 47-8C43 2 26 4 20-6Z',
    INK.red,
    'rose',
  );
  shape(
    g,
    'M24-10C30-3 42-3 47-10C45 0 27 3 24-10Z',
    INK.redDark,
    'rose shade',
  );
  line(
    g,
    'M29-17C32-24 41-23 41-17C41-12 33-12 34-17',
    INK.redDark,
    2.6,
    'petals',
  );
};
DRAW.note = (g, double) => {
  oval(g, 0, 0, 5.6, 4.2, INK.yellow, 'note');
  line(g, 'M4.6-1L4.6-23', INK.yellow, 2.6, 'note stem');
  if (double) {
    oval(g, 17, -3, 5.6, 4.2, INK.yellow, 'note');
    line(g, 'M21.6-4L21.6-26L4.6-23', INK.yellow, 2.6, 'note stem');
    line(g, 'M5-22L21-25', INK.yellow, 4.5, 'note beam');
  } else {
    line(g, 'M4.6-22C12-19 13-14 11-9', INK.yellow, 2.8, 'note flag');
  }
};

/** Seconds per beat, and which beats each front hoof stamps on. */
const BEAT = 0.4;
const NEAR = [0, 1, 2, 4, 6, 8, 9, 10, 12, 14];
const FAR = [3, 5, 7, 11, 13, 15];

scene({
  id: 'guitar',
  title: 'Flamenco',
  text: 'With a Spanish guitar strapped on and a rose in her teeth, she stamps out a flamenco while notes float off the strings.',
  len: 16 * BEAT,
  still: 0.2,
  init(r) {
    attach(r, 'guitarStrap', 'body');
    r.guitar = attach(r, 'guitar', 'body', { at: [73, 154], r: -21, s: 1.02 });
    attach(r, 'rose', 'j', { at: [178, 38], s: 1.1, layer: 'mid' });
    r.notes = [0, 1, 2, 3].map((i) => make(r.back, 'note', i % 2 === 0));
    r.puffs = [0, 1].map(() => line(r.front, 'M0 0', INK.shade, 3, 'stamp'));
  },
  pose(t, r) {
    const b = t / BEAT;
    const n = Math.floor(b);
    const u = b - n;
    // Up fast, held, then down hard: a stamp, not a step.
    const lift =
      u < 0.62
        ? Math.sin((Math.PI / 2) * Math.min(1, u / 0.35))
        : Math.max(0, 1 - ((u - 0.62) / 0.2) ** 2);
    const near = NEAR.includes(n) ? lift : 0;
    const far = FAR.includes(n) ? lift : 0;
    const thud = u > 0.82 ? Math.sin((Math.PI * (u - 0.82)) / 0.18) : 0;
    const sway = Math.sin((2 * Math.PI * b) / 8);
    // A proud head toss at the end of each phrase.
    const toss = bump(b, 6.6, 8.2) + bump(b, 14.6, 16);
    const p = add({
      body: { r: -2 + 1.2 * sway, y: 2.4 * thud },
      neck: { r: -5 + 5 * sway - 7 * toss },
      h: { r: 5 - 4 * sway - 13 * toss + 3 * thud },
      e: { r: -8 - 16 * toss },
      t: { r: 16 + 14 * Math.sin((2 * Math.PI * b) / 2) },
      fl: frontLeg(APART.near, near),
      flk: { r: 66 * near },
      ffl: frontLeg(APART.far, far),
      fflk: { r: 66 * far },
    });
    r.guitar.g.strings.forEach((string, i) => {
      const y = -3 + 3 * i;
      const buzz = 1.6 * Math.sin(t * 70 + i * 2) * (1 - u);
      string.setAttribute(
        'd',
        `M-22 ${y}Q43 ${(y + buzz).toFixed(2)} 108 ${y}`,
      );
    });
    const W = sync(r, p);
    const from = world(W, p, 'body', 74, 128);
    r.notes.forEach((note, i) => {
      const at = mod(b / 8 + i / 4, 1);
      place(
        note,
        from[0] - 34 + i * 12 - 30 * at + 9 * Math.sin(at * 9 + i),
        from[1] - 10 - 96 * at,
        10 * Math.sin(at * 7 + i),
        0.75 + 0.45 * at,
        undefined,
        Math.min(1, at * 6) * Math.min(1, (1 - at) * 3),
      );
    });
    // Little lines jump out from under the hoof that lands.
    const down = u > 0.8 ? (u - 0.8) / 0.2 : u < 0.2 && n > 0 ? 1 + u / 0.2 : 0;
    const x = (u > 0.8 ? NEAR.includes(n) : NEAR.includes(n - 1)) ? 138 : 170;
    r.puffs.forEach((puff, i) => {
      const side = i ? 1 : -1;
      const reach = 12 + 9 * down;
      puff.setAttribute(
        'd',
        `M${x + side * reach} ${GROUND - 3}L${x + side * (reach + 9)} ${GROUND - 8}`,
      );
      puff.style.opacity = down ? 1 - down / 2 : 0;
    });
    return p;
  },
});
