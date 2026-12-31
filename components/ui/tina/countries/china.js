// China: she takes a dumpling out of a steamer, and it's much hotter than it looked.
import {
  add,
  attach,
  bump,
  clamp,
  DRAW,
  edible,
  INK,
  INSIDE,
  k,
  lean,
  line,
  make,
  mod,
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
  turnOf,
  world,
  worlds,
} from './shared';

const BUN = '#fff6e6';
const BUN_SHADE = '#e4d3b8';
const BAMBOO = '#e6bd78';
const BAMBOO_DARK = '#b98543';
/** How long the dumpling is, and half as wide as the steamer. */
const LENGTH = 34;
const BASKET = 60;

DRAW.dumpling = (g) => {
  // held by its near side: her lips are at 0,0 and it goes on along +x
  shape(
    g,
    'M-1 6C-3-6 5-17 17-19C29-17 37-6 35 6C33 13 1 13-1 6Z',
    BUN,
    'dumpling',
  );
  shape(
    g,
    'M-1 6C-1.5 3-1 1 0-1C6 7 28 7 34-1C35 1 35.5 3 35 6C33 13 1 13-1 6Z',
    BUN_SHADE,
    'under the dumpling',
  );
  for (const d of [
    'M17-17C12-13 9-8 8-3',
    'M17-17C16-12 15-8 15-3',
    'M17-17C21-13 23-8 24-3',
  ]) {
    line(g, d, BUN_SHADE, 1.8, 'pleat');
  }
  oval(g, 17, -18.5, 4.5, 3, BUN, 'twist on top');
};
DRAW.steamerBack = (g) => {
  // origin at the middle of the top rim
  oval(g, 0, 0, BASKET, 13, BAMBOO_DARK, 'far rim');
  oval(g, 0, 1.5, BASKET - 5, 10, '#8f6430', 'inside the steamer');
};
DRAW.steamerFront = (g) => {
  // two baskets, one on the other; the nearer half of the top rim
  for (const y of [22, 0]) {
    shape(
      g,
      `M${-BASKET} ${y}C${-BASKET} ${y + 17} ${BASKET} ${y + 17} ${BASKET} ${y}L${BASKET} ${y + 22}C${BASKET} ${y + 39} ${-BASKET} ${y + 39} ${-BASKET} ${y + 22}Z`,
      BAMBOO,
      'basket',
    );
    line(
      g,
      `M${-BASKET + 1} ${y + 20}C${-BASKET + 2} ${y + 36} ${BASKET - 2} ${y + 36} ${BASKET - 1} ${y + 20}`,
      BAMBOO_DARK,
      4,
      'band',
    );
    for (const x of [-34, 0, 34]) {
      const drop = 12.5 * (1 - (x / BASKET) ** 2);
      line(
        g,
        `M${x} ${y + drop + 5}V${y + drop + 14}`,
        BAMBOO_DARK,
        2.4,
        'tie',
      );
    }
  }
};
DRAW.steam = (g) => {
  shape(
    g,
    'M-9 2C-15-2-12-10-5-9C-4-16 6-16 7-9C14-10 16-1 9 2C4 5-4 5-9 2Z',
    INK.white,
    'steam',
  );
};
DRAW.teaBowl = (g) => {
  // origin at its foot
  shape(
    g,
    'M-15-20L15-20C15-8 9-3 6-1L-6-1C-9-3-15-8-15-20Z',
    INK.blue,
    'bowl',
  );
  oval(g, 0, -20, 15, 3.6, INK.snow, 'rim of the bowl');
  oval(g, 0, -19.6, 12, 2.4, '#8fae4b', 'green tea');
};

const GRAB = 1.35;
const UP = 2.2;
const EAT = { from: 2.45, every: 0.85, count: 3 };
const DONE = EAT.from + EAT.every * EAT.count;
const HOT = DONE + 0.05;
const COOL = HOT + 1.9;

function body(t) {
  const lv = k(t, [
    [0.35, 0],
    [1.05, 1.08, 'out'],
    [GRAB + 0.08, 1.08],
    [UP, 0],
  ]);
  const jaw = k(t, [
    [0.65, 0],
    [1.05, 25],
    [1.2, 25],
    [GRAB, 4, 'in'],
    [EAT.from, 4],
  ]);
  const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
  // Then it hits her: head up, mouth open, blowing.
  const hot = k(t, [
    [HOT, 0],
    [HOT + 0.18, 1, 'out'],
    [COOL - 0.4, 1],
    [COOL + 0.2, 0],
  ]);
  const pant = hot * Math.sin((t - HOT) * 13);
  return add(STANDING, lean(lv), {
    neck: { r: -9 * hot },
    h: { r: bite.nod - 12 * hot + 2 * pant },
    j: { r: (t < EAT.from ? jaw : bite.jaw) + hot * 21 + 4 * pant, x: bite.x },
    e: { r: -15 * bump(t, GRAB, GRAB + 0.35) - 34 * hot },
    t: { r: 8 + 9 * Math.sin((2 * Math.PI * t) / 2) + 14 * pant },
  });
}

scene({
  id: 'dumplings',
  title: 'Straight from the steamer',
  text: 'She takes a dumpling out of a bamboo steamer and eats it in three bites. It’s far too hot, so she stands there blowing steam.',
  len: 8,
  still: 2.35,
  init(r) {
    r.bun = attach(r, 'dumpling', 'h', { at: [178, 38], layer: 'mid' });
    r.eat = edible(r, r.bun.g);
    const pose = body(GRAB);
    const W = worlds(pose);
    // Hers sits a little out of the steamer, right under her mouth.
    r.seat = world(W, pose, 'h', ...r.bun.at);
    const middle = [r.seat[0] + LENGTH / 2 + 6, r.seat[1] + 6];
    const top = middle[1] + 55;
    table(r.back, middle[0] + 8, top, 176);
    place(make(r.back, 'steamerBack'), ...middle);
    for (const [x, y] of [
      [-46, -3],
      [16, -3],
    ]) {
      place(make(r.back, 'dumpling'), middle[0] + x, middle[1] + y, 0, 0.9);
    }
    r.waiting = make(r.back, 'dumpling');
    place(make(r.front, 'steamerFront'), ...middle);
    place(make(r.back, 'teaBowl'), middle[0] + 78, top + 1);
    r.steam = Array.from({ length: 6 }, () => make(r.back, 'steam'));
    r.breath = Array.from({ length: 7 }, () => make(r.front, 'steam'));
    r.middle = middle;
  },
  pose(t, r) {
    const p = body(t);
    const W = worlds(p);
    const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
    r.bun.opacity = t >= GRAB && bite.eaten < 1 ? 1 : 0;
    r.bun.r = -turnOf(W, 'h');
    r.eat(bite.eaten * (LENGTH + INSIDE));
    sync(r, p);

    // The next one is there by the time she looks back.
    const next = t < GRAB ? 1 : pop((t - 7.1) / 0.5);
    place(r.waiting, r.seat[0], r.seat[1], 0, 1, next, next > 0 ? 1 : 0);

    // Steam off the basket, all the time. It loops with the clip.
    r.steam.forEach((puff, i) => {
      const u = mod(t / 2 + i / r.steam.length, 1);
      place(
        puff,
        r.middle[0] - 34 + ((i * 29) % 74) + 5 * Math.sin(u * 7 + i),
        r.middle[1] - 14 - 78 * u,
        0,
        0.5 + 0.9 * u,
        undefined,
        0.5 * Math.sin(Math.PI * u),
      );
    });
    // And off her, once she has noticed.
    const [x, y] = mouthAt(W, p);
    r.breath.forEach((puff, i) => {
      const u = (t - HOT - 0.1 - i * 0.24) / 0.8;
      const on = clamp(u);
      place(
        puff,
        x + 6 + 66 * on * (2 - on) * 0.8,
        y - 2 - 26 * on * on,
        0,
        0.35 + 1.1 * on,
        undefined,
        u > 0 && u < 1 ? 0.9 * (1 - on) : 0,
      );
    });
    return p;
  },
});
