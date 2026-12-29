// United States: picks a slice of pizza out of the box and eats it, crust and all.
import {
  add,
  attach,
  box,
  bump,
  clamp,
  crumbs,
  DRAW,
  edible,
  INK,
  INSIDE,
  k,
  lean,
  lerp,
  line,
  make,
  mouthAt,
  mouthfuls,
  oval,
  place,
  pop,
  STANDING,
  scene,
  shape,
  sync,
  table,
  text,
  transformAt,
  turnOf,
  world,
  worlds,
} from './shared';

DRAW.pizzaSlice = (g) => {
  // the tip is in her mouth, the crust is at the far end
  shape(g, 'M-9 0L52-25C55-9 55 9 52 25Z', INK.yellow, 'cheese');
  shape(g, 'M-9 0L52 25L52 21L4 1Z', '#f0a92c', 'cheese edge');
  for (const [x, y, size] of [
    [16, 1, 5.4],
    [33, -8, 6.4],
    [36, 9, 6.4],
  ]) {
    oval(g, x, y, size, size, INK.red, 'pepperoni');
  }
  for (const [x, y] of [
    [24, -3],
    [44, 1],
    [27, 8],
  ]) {
    oval(g, x, y, 2.6, 1.6, INK.greenDark, 'basil');
  }
  shape(
    g,
    'M50-29C57-31 63-26 63-19C65-7 65 7 63 19C63 26 57 31 50 29C48 27 49 24 50 20C52 8 52-8 50-20C49-24 48-27 50-29Z',
    INK.bread,
    'crust',
  );
  line(g, 'M58-22C60-8 60 8 58 22', INK.crust, 2, 'crust line');
};
DRAW.pizzaBox = (g) => {
  // origin at the middle of the table top; the lid stands open at the back
  shape(g, 'M-44-10L-32-78L52-78L46-10Z', INK.cream, 'box lid');
  shape(g, 'M-33-72L47-72L46.5-66L-34-66Z', INK.red, 'box stripe');
  const word = text(g, 7, -38, 22, 'PIZZA');
  word.style.fill = INK.red;
  box(g, -48, -11, 98, 11, 2, INK.white, 'box side');
  box(g, -48, -4, 98, 4, 0, INK.red, 'box side stripe');
};

const GRAB = 1.35;
const EAT = { from: 2.5, every: 0.95, count: 5 };
const LENGTH = 66 + INSIDE;
/** Tilt of the slice in the air: flat in the box, drooping when she holds it. */
const tilt = (t) =>
  k(t, [
    [GRAB, 0],
    [2.1, 14],
  ]);
const FLAT = 0.34;

function body(t) {
  const lv = k(t, [
    [0.35, 0],
    [1.1, 1, 'out'],
    [GRAB + 0.1, 1],
    [2.2, 0.04],
    [2.5, 0],
  ]);
  const jaw = k(t, [
    [0.6, 0],
    [1.05, 26],
    [1.22, 26],
    [GRAB, 2, 'in'],
    [2.4, 2],
    [2.5, 0],
  ]);
  const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
  const happy = bump(t, 7.35, 8.05);
  return add(STANDING, lean(lv), {
    neck: { r: -4 * happy },
    h: { r: bite.nod - 8 * happy },
    j: { r: jaw + bite.jaw, x: bite.x },
    e: { r: -16 * bump(t, GRAB, GRAB + 0.35) - 22 * happy },
    t: {
      r: 12 * Math.sin(t * 7) * clamp((t - 2.4) * 2) * clamp((8.4 - t) * 2),
    },
  });
}

scene({
  id: 'pizza',
  title: 'Pizza slice',
  text: 'Leans into a pizza box, picks up a slice by the tip and eats it bite by bite.',
  len: 8.6,
  still: 3.1,
  init(r) {
    r.slice = attach(r, 'pizzaSlice', 'h', { at: [178, 37.5], layer: 'mid' });
    r.eat = edible(r, r.slice.g);
    const pose = body(GRAB);
    r.slice.r = -turnOf(worlds(pose), 'h');
    r.slice.sy = FLAT;
    const [x, y] = mouthAt(worlds(pose), pose);
    const top = y + 21;
    table(r.back, x + 32, top, 124);
    place(make(r.back, 'pizzaBox'), x + 32, top);
    r.strings = [0, 1, 2].map(() =>
      line(r.front, 'M0 0', INK.yellow, 3, 'melted cheese'),
    );
    r.box = [x + 32, top - 10];
    r.waiting = make(r.back, 'pizzaSlice');
    r.waitingAt = transformAt(pose, r.slice);
    r.crumbs = [0, 1, 2, 3].map(() => make(r.front, 'crumb', 'crust'));
  },
  pose(t, r) {
    const p = body(t);
    const W = worlds(p);
    const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
    const held = t >= GRAB;
    r.slice.opacity = held && bite.eaten < 1 ? 1 : 0;
    r.slice.r = tilt(t) - turnOf(W, 'h');
    r.slice.sy = k(t, [
      [GRAB, FLAT],
      [1.95, 1],
    ]);
    r.eat(bite.eaten * LENGTH);
    sync(r, p);

    // The next slice pops up in the box once this one is gone.
    const back = held ? pop((t - 8) / 0.4) : 1;
    r.waiting.setAttribute(
      'transform',
      `${r.waitingAt} translate(28 0) scale(${back.toFixed(3)}) translate(-28 0)`,
    );
    r.waiting.style.display = back > 0 ? '' : 'none';

    // Melted cheese stretches from the box to the slice, thins and snaps.
    const pull = clamp((t - GRAB) / 0.62);
    r.strings.forEach((string, i) => {
      const end = world(W, p, 'h', 178, 37.5);
      const a = tilt(t) * (Math.PI / 180);
      const along = 24 + i * 13;
      const to = [
        end[0] + along * Math.cos(a),
        end[1] + along * Math.sin(a) + 3,
      ];
      const from = [r.box[0] - 12 + i * 15, r.box[1]];
      const sag = 14 * (1 - pull);
      string.setAttribute(
        'd',
        `M${from}Q${lerp(from[0], to[0], 0.5)} ${lerp(from[1], to[1], 0.5) + sag} ${to}`,
      );
      string.style.strokeWidth = 4 - 3 * pull;
      string.style.opacity = held && pull < 1 - i * 0.12 ? 1 : 0;
    });
    const last =
      EAT.from + EAT.every * (Math.floor((t - EAT.from) / EAT.every) + 0.24);
    crumbs(
      r.crumbs,
      world(W, p, 'h', 184, 42),
      t > EAT.from && bite.eaten < 1 ? t - last : -1,
      12,
      0.9,
    );
    return p;
  },
});
