// Italy: she slurps one extremely long noodle off a plate of spaghetti, chewing the whole way.
import {
  add,
  attach,
  bump,
  clamp,
  DRAW,
  INK,
  k,
  lean,
  lerp,
  line,
  make,
  mouthAt,
  oval,
  place,
  STANDING,
  scene,
  shape,
  sync,
  table,
  trace,
  world,
  worlds,
} from './shared';

const PASTA = '#f7d374';
const PASTA_DARK = '#d9a93f';
const SAUCE = '#d8321f';

DRAW.tablecloth = (g, width) => {
  // hangs from the table top at y 0
  const h = 34;
  shape(
    g,
    `M${-width / 2} 0L${width / 2} 0L${width / 2 + 3} ${h}L${-width / 2 - 3} ${h}Z`,
    INK.white,
    'tablecloth',
  );
  const size = width / 12;
  for (let row = 0; row < 3; row++) {
    for (let i = row % 2; i < 12; i += 2) {
      shape(
        g,
        `M${-width / 2 + i * size} ${(row * h) / 3}h${size}v${h / 3}h${-size}Z`,
        INK.red,
        'check',
      );
    }
  }
};
DRAW.spaghetti = (g) => {
  // a heap on a plate, origin at the middle of the plate; g.heap shrinks as she eats
  oval(g, 0, 0, 47, 7, INK.white, 'plate');
  oval(g, 0, -1.5, 36, 4.5, INK.snow, 'plate well');
  g.heap = shape(g, 'M0 0', PASTA, 'heap');
  g.heap.remove();
  const heap = make(g, 'pastaHeap');
  g.heap = heap;
};
DRAW.pastaHeap = (g) => {
  shape(
    g,
    'M-34-1C-36-16-22-31 0-31C22-31 36-16 34-1C20 4-20 4-34-1Z',
    PASTA,
    'spaghetti',
  );
  for (const d of [
    'M-30-5C-22-18-6-14 2-6',
    'M-24-14C-10-26 8-22 14-10',
    'M-8-3C2-16 20-18 29-7',
    'M-14-26C0-20 18-26 25-16',
    'M-32-10C-28-2-14-2-8-10',
    'M8-4C14-10 24-10 31-3',
  ]) {
    line(g, d, PASTA_DARK, 2.2, 'strand');
  }
  shape(
    g,
    'M-19-22C-17-34-7-38 1-37C12-37 19-31 20-21C15-15 12-22 6-18C1-14-4-21-9-17C-13-15-18-17-19-22Z',
    SAUCE,
    'sauce',
  );
  oval(g, -6, -36, 7.5, 7, INK.brown, 'meatball');
  oval(g, 8, -35, 6.5, 6.2, '#8d5930', 'meatball');
  shape(g, 'M0-41C3-50 11-51 15-48C12-42 6-39 0-41Z', INK.green, 'basil');
};
DRAW.wine = (g) => {
  // a glass of red, origin at its foot
  oval(g, 0, -1, 14, 3, INK.snow, 'foot of the glass');
  box2(g);
  shape(
    g,
    'M-16-66L16-66C20-44 11-29 0-29C-11-29-20-44-16-66Z',
    '#eaf4ff',
    'glass',
    0.55,
  );
  shape(
    g,
    'M-17.3-54L17.3-54C17-38 9-31.5 0-31.500C-9-31.5-17-38-17.3-54Z',
    '#a01737',
    'wine',
  );
  g.level = oval(g, 0, -54, 17.3, 2.8, '#c7284f', 'top of the wine');
  line(g, 'M-11-60C-12.5-52-11-44-7-39', INK.white, 2.4, 'shine');
};
const box2 = (g) => line(g, 'M0-3L0-30', INK.snow, 3.6, 'stem');

const GRAB = 1.3;
const SLURP = 1.9;
const GONE = 6.4;
const LEAN = 0.98;

function body(t) {
  const lv = k(t, [
    [0.35, 0],
    [1.1, LEAN, 'out'],
    [GRAB + 0.05, LEAN],
    [SLURP + 0.3, 0.08],
    [GONE, 0.02],
    [GONE + 0.4, 0],
  ]);
  const jaw = k(t, [
    [0.7, 0],
    [1.05, 20],
    [1.18, 20],
    [GRAB, 2, 'in'],
    [SLURP, 2],
  ]);
  // She chews in time with the slurp until the last of it whips in.
  const on = clamp((t - SLURP) * 3) * clamp((7.3 - t) * 3);
  const beat = 2 * Math.PI * 1.9 * (t - SLURP);
  const chew = on * (0.5 - 0.5 * Math.cos(beat)) * 13;
  const end = bump(t, GONE - 0.06, GONE + 0.4);
  const sigh = bump(t, 7.4, 8.1);
  return add(STANDING, lean(lv), {
    neck: { r: -7 * clamp((t - SLURP) * 2) * clamp((7.2 - t) * 2) - 5 * end },
    h: { r: 2.4 * on * Math.sin(beat + 0.7) - 9 * end - 5 * sigh },
    j: { r: jaw + chew, x: 2.2 * on * Math.sin(beat) },
    mouth: t > SLURP && on ? chew / 34 : undefined,
    e: { r: -30 * end - 18 * sigh },
    t: { r: 8 + 8 * Math.sin((2 * Math.PI * t) / 1.7) },
  });
}

scene({
  id: 'spaghetti',
  title: 'One long noodle',
  text: 'She takes the end of a noodle from a plate of spaghetti and slurps it in, chewing all the way. It goes on for a very long time. A glass of red wine stands beside the plate.',
  len: 8.5,
  still: 3.4,
  init(r) {
    const pose = body(GRAB);
    const [x, y] = mouthAt(worlds(pose), pose);
    const plate = [x + 27, y + 24];
    const width = 152;
    const middle = x + 58;
    const top = plate[1] + 3;
    table(r.back, middle, top, width);
    place(make(r.back, 'tablecloth', width - 6), middle, top + 1);
    place(make(r.back, 'wine'), x + 107, top + 1, 0, 1.12);
    r.plate = make(r.back, 'spaghetti');
    place(r.plate, ...plate);
    r.from = [plate[0] - 24, plate[1] - 17];
    r.edge = line(r.front, 'M0 0', PASTA_DARK, 7, 'noodle edge');
    r.noodle = line(r.front, 'M0 0', PASTA, 4.6, 'noodle');
    r.specks = Array.from({ length: 5 }, (_, i) =>
      oval(
        r.front,
        0,
        0,
        2.8 + (i % 3) * 0.7,
        2.6,
        SAUCE,
        'sauce on the noodle',
      ),
    );
    r.splash = Array.from({ length: 5 }, () =>
      oval(r.front, 0, 0, 2.8, 2.8, SAUCE, 'splash'),
    );
    r.dot = attach(r, 'sauceDot', 'h', { at: [172, 26] });
  },
  pose(t, r) {
    const p = body(t);
    // Sauce on her nose from the last whip, until she licks it off.
    r.dot.opacity = t > GONE + 0.02 && t < 7.7 ? 1 : 0;
    const W = sync(r, p);
    const lips = world(W, p, 'h', 180, 37);
    const seen = t >= GRAB && t < GONE;
    // It hangs almost to the floor, and gets shorter as she reels it in. Then
    // the loose end leaves the plate and whips up to her mouth.
    const sag = k(t, [
      [GRAB, 0],
      [SLURP + 0.6, 158, 'out'],
      [GONE - 1.1, 40],
      [GONE - 0.42, 4],
    ]);
    const whip = clamp((t - (GONE - 0.42)) / 0.42);
    const pull = t * 1.9 * 2 * Math.PI;
    const at = (u) => {
      const v = lerp(0, 1 - whip * whip, u);
      const middle = Math.sin(Math.PI * v);
      const wave = Math.sin(v * 15 + pull) * middle;
      const lash = whip * Math.sin(v * 7 + t * 24) * 22 * v;
      return [
        lerp(lips[0], r.from[0], v) + (3 + sag * 0.045) * wave + lash,
        lerp(lips[1], r.from[1], v) + sag * 4 * v * (1 - v) + 2 * wave,
      ];
    };
    const d = trace(at, 60);
    for (const strand of [r.edge, r.noodle]) {
      strand.setAttribute('d', d);
      strand.style.opacity = seen ? 1 : 0;
    }
    // Sauce rides up the noodle, which is how you can tell it's moving.
    r.specks.forEach((speck, i) => {
      const u = 1 - ((t * 0.6 + i * 0.23) % 1);
      const [x, y] = at(u);
      speck.setAttribute('cx', x);
      speck.setAttribute('cy', y);
      speck.style.opacity =
        seen && t > SLURP - 0.2 && whip < 0.6
          ? clamp((1 - u) * 8) * clamp(u * 14)
          : 0;
    });
    r.splash.forEach((drop, i) => {
      const u = (t - GONE) / 0.55;
      const a = -2.5 + i * 0.52;
      drop.setAttribute('cx', lips[0] + Math.cos(a) * 34 * u);
      drop.setAttribute('cy', lips[1] + Math.sin(a) * 34 * u + 50 * u * u);
      drop.style.opacity = u > 0 && u < 1 ? 1 - u : 0;
    });
    // The heap sinks as it goes, and wobbles with each pull. Seconds arrive at the end.
    const left = k(t, [
      [SLURP, 1],
      [GONE - 0.4, 0.62],
      [7.7, 0.62],
      [8.3, 1, 'back'],
    ]);
    const jiggle = seen && t > SLURP ? 0.018 * Math.sin(pull * 2) : 0;
    place(r.plate.heap, 0, 0, 0, 0.86 + 0.14 * left - jiggle, left + jiggle);
    return p;
  },
});
DRAW.sauceDot = (g) => oval(g, 0, 0, 4, 3, SAUCE, 'sauce on her nose');
