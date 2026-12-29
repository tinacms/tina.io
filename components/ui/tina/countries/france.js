// France: takes a baguette from a basket and eats the whole thing.
import {
  add,
  attach,
  box,
  bump,
  crumbs,
  DRAW,
  EARS_IN,
  edible,
  GROUND,
  hatEars,
  INK,
  k,
  lean,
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
  transformAt,
  turnOf,
  world,
  worlds,
} from './shared';

DRAW.frenchBeret = (g) => {
  // origin at the middle of the band
  shape(
    g,
    'M-17-1C-36-5-34-23-13-25C4-29 27-23 26-11C26-4 18-1 14 0Z',
    INK.blue,
    'beret',
  );
  shape(
    g,
    'M-17-1C-27-3-32-9-30-14C-17-5 12-3 26-11C26-4 18-1 14 0Z',
    INK.blueDark,
    'beret shade',
  );
  box(g, -17, -3, 32, 6, 3, INK.blueDark, 'beret band');
  line(g, 'M-1-25L0-31', INK.blue, 3, 'beret stalk');
};
DRAW.loaf = (g) => {
  // a baguette along +x, one end in her mouth
  box(g, -7, -8, 112, 16, 8, INK.bread, 'baguette');
  box(g, -3, 2, 104, 5, 2.5, '#d9923a', 'baguette underside');
  for (let i = 0; i < 6; i++) {
    line(g, `M${5 + i * 16} 3L${15 + i * 16} -5`, INK.cream, 3, 'score');
  }
};
DRAW.basket = (g, w, h) => {
  // open wicker, origin at the middle of the base
  shape(
    g,
    `M${-w / 2} ${-h}L${w / 2} ${-h}L${w * 0.4} 0L${-w * 0.4} 0Z`,
    INK.wood,
    'basket',
  );
  for (let y = -h + 9; y < -3; y += 8) {
    for (let x = -w * 0.38; x < w * 0.36; x += 12) {
      const shift = Math.round((y + h) / 8) % 2 ? 6 : 0;
      if (Math.abs(x + shift + 3) < w * 0.4 - 4) {
        line(
          g,
          `M${x + shift} ${y}L${x + shift + 6} ${y}`,
          INK.woodDark,
          2.6,
          'weave',
        );
      }
    }
  }
  box(g, -w / 2 - 3, -h - 4, w + 6, 7, 3.5, INK.woodDark, 'basket rim');
};
DRAW.roundLoaf = (g) => {
  oval(g, 0, 0, 17, 12, INK.bread, 'round loaf');
  line(g, 'M-8-5L-3 3M0-7L5 2M8-5L12 1', INK.cream, 2.6, 'score');
};
DRAW.croissant = (g) => {
  shape(
    g,
    'M-17 6C-17-8-8-13 0-13C8-13 17-8 17 6C12 7 9 3 7 0C3-3-3-3-7 0C-9 3-12 7-17 6Z',
    INK.bread,
    'croissant',
  );
  line(
    g,
    'M-10-8L-7-1M-3-12L-2-3M4-12L3-3M11-7L8-1',
    INK.crust,
    2,
    'croissant fold',
  );
};
DRAW.breton = (g) => {
  // a white scarf with blue stripes, knotted at the side
  shape(
    g,
    'M-20-8C-8 0 8-1 19-9C24-3 24 8 21 13C8 22-11 22-24 13C-26 6-24-3-20-8Z',
    INK.white,
    'scarf',
  );
  line(g, 'M-22-1C-8 8 9 7 21-2', INK.blueDark, 3.2, 'scarf stripe');
  line(g, 'M-24 8C-9 17 9 16 22 7', INK.blueDark, 3.2, 'scarf stripe');
};
DRAW.bretonEnd = (g) => {
  shape(g, 'M-6-3L6-3L9 34L-7 34Z', INK.white, 'scarf end');
  for (const y of [6, 15, 24]) {
    line(
      g,
      `M${-6 - y / 30} ${y}L${6 + y / 12} ${y}`,
      INK.blueDark,
      3.2,
      'scarf stripe',
    );
  }
};

const GRAB = 1.5;
const EAT = { from: 3.1, every: 0.82, count: 7 };
const LENGTH = 106;
const LEAN = 1.12;

function body(t) {
  const lv = k(t, [
    [0.4, 0],
    [1.2, LEAN, 'out'],
    [GRAB + 0.08, LEAN],
    [2.6, 0],
  ]);
  // The neck lifts first, so the loaf comes straight up out of the basket.
  const lift = bump(t, GRAB, 3);
  const jaw = k(t, [
    [0.8, 0],
    [1.15, 26],
    [1.36, 26],
    [GRAB, 2, 'in'],
    [3, 2],
    [3.1, 0],
  ]);
  const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
  const happy = bump(t, 8.9, 9.6);
  return add(STANDING, lean(lv), EARS_IN, {
    neck: { r: -9 * lift - 4 * happy },
    h: { r: bite.nod - 6 * happy },
    j: { r: jaw + bite.jaw, x: bite.x },
    t: { r: 8 + 9 * Math.sin((2 * Math.PI * t) / 1.25) },
  });
}
/** The loaf stands in the basket, then swings out level as she lifts it. */
const tilt = (t) =>
  k(t, [
    [GRAB, 78],
    [1.95, 74],
    [2.9, 8],
  ]);

scene({
  id: 'baguette',
  title: 'Beret and baguette',
  text: 'In a beret and a striped scarf, she takes a baguette from a basket of bread and eats it from one end to the other.',
  len: 10,
  still: 4,
  init(r) {
    r.loaf = attach(r, 'loaf', 'h', { at: [178, 37.5] });
    r.eat = edible(r, r.loaf.g);
    const pose = body(GRAB);
    r.loaf.r = tilt(GRAB) - turnOf(worlds(pose), 'h');
    const [x, y] = mouthAt(worlds(pose), pose);
    const foot = [x + 14, GROUND];
    // the loaves that stay behind
    for (const [dx, dy, turn] of [
      [18, 22, 84],
      [34, 12, 98],
    ]) {
      place(make(r.back, 'loaf'), x + dx, y + dy, turn, 0.95);
    }
    r.waiting = make(r.back, 'loaf');
    r.waitingAt = transformAt(pose, r.loaf);
    place(make(r.front, 'basket', 76, 66), ...foot);
    const second = [foot[0] + 77, GROUND];
    for (const [dx, dy] of [
      [-15, -42],
      [15, -43],
      [0, -52],
    ]) {
      place(make(r.back, 'roundLoaf'), second[0] + dx, second[1] + dy);
    }
    place(make(r.front, 'basket', 66, 40), ...second);
    const third = [-34, GROUND];
    for (const [dx, dy, turn] of [
      [-12, -31, -8],
      [13, -31, 10],
      [0, -39, 0],
    ]) {
      place(make(r.back, 'croissant'), third[0] + dx, third[1] + dy, turn);
    }
    place(make(r.back, 'basket', 62, 28), ...third);
    r.end = attach(r, 'bretonEnd', 'neck', { at: [158, 102] });
    attach(r, 'breton', 'neck', { at: [147, 88], r: 4 });
    attach(r, 'frenchBeret', 'h', { at: [152, 20], r: -4 });
    r.ears = hatEars(r, [
      [141, 2, -16],
      [160, 1, 8],
    ]);
    r.crumbs = [0, 1, 2, 3].map(() => make(r.front, 'crumb', 'crust'));
  },
  pose(t, r) {
    const p = body(t);
    const W = worlds(p);
    const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
    const held = t >= GRAB;
    r.loaf.opacity = held && bite.eaten < 1 ? 1 : 0;
    r.loaf.r = tilt(t) - turnOf(W, 'h');
    r.eat(bite.eaten * LENGTH);
    r.end.r = -turnOf(W, 'neck') - 4 + 6 * Math.sin((2 * Math.PI * t) / 2.5);
    r.ears.forEach((ear, i) => {
      ear.r =
        ear.rest -
        14 * bump(t, GRAB + 0.1 * i, GRAB + 0.4 + 0.1 * i) -
        12 * bump(t, 8.9, 9.6);
    });
    sync(r, p);
    const back = held ? pop((t - 9.3) / 0.45) : 1;
    r.waiting.setAttribute(
      'transform',
      `${r.waitingAt} translate(${(90 * (1 - back)).toFixed(1)} 0)`,
    );
    r.waiting.style.display = back > 0 ? '' : 'none';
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
