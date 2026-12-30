// United States: leans over an open pizza box, lifts a slice out by its tip and eats it, crust and all.
import {
  add,
  attach,
  bump,
  clamp,
  crumbs,
  DRAW,
  edible,
  el,
  GROUND,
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
  RAD,
  STANDING,
  scene,
  shape,
  sync,
  text,
  turnOf,
  world,
  worlds,
} from './shared';

/**
 * The box, the pizza and the slice are all seen from one spot, a little above
 * the table. Points are `x` across, `d` away from us and `z` up, measured from
 * the middle of the pizza. The slice keeps this view when she lifts it, so it
 * never turns to face us on its way to her mouth.
 */
const TILT = 0.46;
const view = (x, d, z = 0) => {
  const far = 1 / (1 + d * 0.0014);
  return [x * far, (-TILT * d - 0.89 * z) * far];
};
const flat = (...points) =>
  `M${points.map((p) => view(...p).map((v) => v.toFixed(1))).join('L')}Z`;
/** Part of a ring on the pizza, between two radii and two angles in degrees. */
const ring = (inner, outer, from, to, z = 0) => {
  const arc = (radius, a, b) =>
    Array.from({ length: 25 }, (_, i) => {
      const angle = lerp(a, b, i / 24) * RAD;
      return [radius * Math.cos(angle), radius * Math.sin(angle), z];
    });
  return flat(...arc(outer, from, to), ...arc(inner, to, from));
};

const PIZZA = 57;
const CRUST = 9;
/** Half the width of the box, and how high its sides are. */
const BOX = { half: 62, side: 11 };
const CARD = '#cf9a62';
const CARD_DARK = '#a87643';
const SAUCE = '#e0662b';
/** Her slice is the sixth that points away from her, so its tip is nearest. */
const CUT = 30;

const PEPPERONI = [
  [21, 3],
  [38, 15],
];
const BASIL = [
  [31, -8],
  [41, -17],
];
function topped(g, from, to) {
  // the edge below, then the crust, the sauce and the cheese
  shape(g, ring(0, PIZZA, from, to, -4), INK.crust, 'underside');
  shape(g, ring(0, PIZZA, from, to), INK.bread, 'crust');
  shape(g, ring(0, PIZZA - CRUST, from, to), SAUCE, 'sauce');
  shape(g, ring(0, PIZZA - CRUST - 2, from, to), INK.yellow, 'cheese');
}
function toppings(g, turn) {
  const on = (radius, angle) =>
    view(
      radius * Math.cos((angle + turn) * RAD),
      radius * Math.sin((angle + turn) * RAD),
    );
  for (const spot of PEPPERONI) {
    oval(g, ...on(...spot), 7, 3.8, INK.red, 'pepperoni');
  }
  for (const spot of BASIL) {
    oval(g, ...on(...spot), 3, 1.6, INK.greenDark, 'basil');
  }
}
DRAW.pizzaSlice = (g) => {
  // the tip is just inside her lips, the crust is at the far end
  const slice = el('g', { transform: `translate(${-INSIDE - 1} 0)` }, g);
  topped(slice, -CUT, CUT);
  toppings(slice, 0);
};
/** The pizza in the box: all of it, or the five slices she leaves. */
DRAW.pizza = (g, whole) => {
  const [from, to] = whole ? [0, 360] : [CUT, 360 - CUT];
  topped(g, from, to);
  for (let sixth = whole ? 0 : 1; sixth < 6; sixth++) {
    toppings(g, sixth * 60);
  }
  for (let cut = whole ? 0 : 1; cut < (whole ? 6 : 5); cut++) {
    const angle = (CUT + cut * 60) * RAD;
    const end = view(PIZZA * Math.cos(angle), PIZZA * Math.sin(angle));
    line(g, `M0 0L${end}`, SAUCE, 1.6, 'cut');
  }
};
DRAW.boxInside = (g) => {
  const { half, side } = BOX;
  shape(
    g,
    flat([-half, -half], [half, -half], [half, half], [-half, half]),
    CARD,
    'bottom of the box',
  );
  oval(g, 0, 0, PIZZA - 4, TILT * (PIZZA - 4), CARD_DARK, 'grease');
  shape(
    g,
    flat([-half, half], [half, half], [half, half, side], [-half, half, side]),
    CARD_DARK,
    'back of the box',
  );
  for (const x of [-half, half]) {
    shape(
      g,
      flat([x, -half], [x, half], [x, half, side], [x, -half, side]),
      CARD_DARK,
      'side of the box',
    );
  }
};
DRAW.boxFront = (g) => {
  const { half, side } = BOX;
  shape(
    g,
    flat(
      [-half, -half, -1],
      [half, -half, -1],
      [half, -half, side],
      [-half, -half, side],
    ),
    INK.white,
    'front of the box',
  );
  shape(
    g,
    flat(
      [-half, -half, 2],
      [half, -half, 2],
      [half, -half, 6],
      [-half, -half, 6],
    ),
    INK.red,
    'stripe',
  );
};
DRAW.boxLid = (g) => {
  g.face = shape(g, '', CARD, 'lid');
  g.lip = shape(g, '', INK.white, 'edge of the lid');
  g.word = text(g, 0, 8, 25, 'PIZZA');
};
/** Turns the lid on its hinge at the back: 0 is shut, 180 is flat open. */
function setLid(g, angle) {
  const { half, side } = BOX;
  const at = (x, along, drop = 0) => [
    x,
    half - along * Math.cos(angle * RAD) - drop * Math.sin(angle * RAD),
    side + along * Math.sin(angle * RAD) - drop * Math.cos(angle * RAD),
  ];
  const deep = half * 2 + 1;
  const [, hinge] = view(...at(0, 0));
  const [, edge] = view(...at(0, deep));
  const outside = edge > hinge;
  g.face.setAttribute(
    'd',
    flat(at(-half, 0), at(half, 0), at(half, deep), at(-half, deep)),
  );
  g.face.style.fill = outside ? INK.red : CARD;
  g.lip.setAttribute(
    'd',
    flat(
      at(-half, deep),
      at(half, deep),
      at(half, deep, side - 2),
      at(-half, deep, side - 2),
    ),
  );
  g.lip.style.fill = outside ? INK.white : CARD_DARK;
  g.word.style.display = outside ? '' : 'none';
  g.word.setAttribute(
    'transform',
    `translate(0 ${((hinge + edge) / 2).toFixed(1)}) scale(1 ${((edge - hinge) / deep + 0.12).toFixed(3)})`,
  );
}
DRAW.pizzaTable = (g) => {
  const top = -3;
  for (const x of [-58, 58]) {
    line(g, `M${x * 0.9}-10L${x * 0.94} ${g.foot - 8}`, '#8a5c2c', 6, 'leg');
  }
  shape(
    g,
    flat([-74, -72, top], [74, -72, top], [74, 80, top], [-74, 80, top]),
    INK.wood,
    'table top',
  );
};

const GRAB = 1.35;
const LIFTED = 2.2;
const EAT = { from: 2.45, every: 0.95, count: 4 };
const FINISHED = EAT.from + EAT.every * EAT.count;
const LENGTH = PIZZA;
const SHUT = FINISHED + 0.95;
const REOPEN = SHUT + 0.45;
const OPEN = 158;

/** The slice sags at the crust end while she holds it by the tip. */
const sag = (t) =>
  k(t, [
    [GRAB, 0],
    [GRAB + 0.35, 13, 'out'],
    [LIFTED, 7],
    [LIFTED + 0.25, 9],
  ]);

function body(t) {
  const lv = k(t, [
    [0.3, 0],
    [1.1, 1.3, 'out'],
    [GRAB + 0.1, 1.3],
    [LIFTED, 0.03],
    [LIFTED + 0.25, 0],
  ]);
  const jaw = k(t, [
    [0.6, 0],
    [1.05, 24],
    [1.2, 24],
    [GRAB, 3, 'in'],
    [EAT.from, 3],
  ]);
  const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
  const happy = bump(t, FINISHED + 0.05, FINISHED + 0.75);
  // she watches the lid come down and go up again
  const peek = k(t, [
    [SHUT - 0.3, 0],
    [SHUT, 1],
    [REOPEN + 0.3, 1],
    [REOPEN + 0.8, 0],
  ]);
  return add(STANDING, lean(lv), {
    root: { x: -8 },
    neck: { r: -4 * happy + 4 * peek },
    h: { r: (-20 * lv) / 1.3 + bite.nod - 8 * happy + 9 * peek },
    j: { r: t < EAT.from ? jaw : bite.jaw, x: bite.x },
    e: {
      r:
        -16 * bump(t, GRAB, GRAB + 0.35) -
        22 * happy -
        18 * bump(t, SHUT, SHUT + 0.35),
    },
    t: {
      r:
        12 *
        Math.sin(t * 7) *
        clamp((t - LIFTED) * 2) *
        clamp((FINISHED + 1 - t) * 2),
    },
  });
}

scene({
  id: 'pizza',
  title: 'Pizza slice',
  text: 'Leans over an open pizza box, lifts out a slice by its tip and eats it bite by bite. The box shuts and opens again on a whole pizza.',
  len: 8.7,
  still: 2.4,
  init(r) {
    r.slice = attach(r, 'pizzaSlice', 'h', { at: [178, 37.5], layer: 'mid' });
    r.eat = edible(r, r.slice.g);
    const pose = body(GRAB);
    const [x, y] = world(worlds(pose), pose, 'h', ...r.slice.at);
    r.middle = [x - INSIDE - 1, y];
    const here = (parent, name, ...args) => {
      const g = make(parent, name, ...args);
      place(g, ...r.middle);
      return g;
    };
    const table = el('g', { 'data-prop': 'pizzaTable' }, r.back);
    table.foot = GROUND - r.middle[1];
    DRAW.pizzaTable(table);
    place(table, ...r.middle);
    // the front edge and front legs, nearest to us
    const [left, front] = view(-74, -72, -3);
    for (const side of [-1, 1]) {
      line(
        table,
        `M${side * 71} ${front + 8}L${side * 74} ${table.foot - 2}`,
        INK.woodDark,
        7,
        'leg',
      );
    }
    shape(
      table,
      `M${left} ${front - 0.5}H${-left}V${front + 8}H${left}Z`,
      INK.woodDark,
      'edge of the table',
    );
    r.box = el('g', {}, r.back);
    here(r.box, 'boxInside');
    r.whole = here(r.box, 'pizza', true);
    r.rest = here(r.box, 'pizza', false);
    r.strings = [0, 1, 2, 3].map(() =>
      line(r.box, 'M0 0', INK.yellow, 3, 'melted cheese'),
    );
    here(r.box, 'boxFront');
    r.lid = here(r.box, 'boxLid');
    r.crumbs = [0, 1, 2, 3].map(() => make(r.front, 'crumb', 'crust'));
  },
  pose(t, r) {
    const p = body(t);
    const W = worlds(p);
    const bite = mouthfuls(t, EAT.from, EAT.every, EAT.count);
    const held = t >= GRAB;
    r.slice.opacity = held && bite.eaten < 1 ? 1 : 0;
    r.slice.r = sag(t) - turnOf(W, 'h');
    // the crust folds as she pulls the last of it in
    r.slice.sy = lerp(1, 0.62, clamp((bite.eaten - 0.55) / 0.25));
    r.eat(bite.eaten * LENGTH);
    sync(r, p);
    const missing = held && t < SHUT;
    r.whole.style.display = missing ? 'none' : '';
    r.rest.style.display = missing ? '' : 'none';

    setLid(
      r.lid,
      k(t, [
        [SHUT - 0.4, OPEN],
        [SHUT, 0, 'in'],
        [REOPEN, 0],
        [REOPEN + 0.4, OPEN + 6, 'out'],
        [REOPEN + 0.6, OPEN],
      ]),
    );
    // The shut box gives a little hop, and there's a fresh pizza in it.
    r.box.setAttribute(
      'transform',
      `translate(0 ${(-7 * bump(t, SHUT + 0.05, REOPEN - 0.05)).toFixed(2)})`,
    );

    // Melted cheese stretches from both cut edges to the slice, thins and snaps.
    const pull = clamp((t - GRAB) / 0.55);
    const end = world(W, p, 'h', ...r.slice.at);
    r.strings.forEach((string, i) => {
      const side = i % 2 ? 1 : -1;
      const out = i < 2 ? 16 : 29;
      const [fx, fy] = view(
        out * Math.cos(CUT * RAD),
        side * out * Math.sin(CUT * RAD),
      );
      const from = [r.middle[0] + fx, r.middle[1] + fy];
      const a = sag(t) * RAD;
      const to = [
        end[0] - INSIDE - 1 + fx * Math.cos(a) - fy * Math.sin(a),
        end[1] + fx * Math.sin(a) + fy * Math.cos(a),
      ];
      string.setAttribute(
        'd',
        `M${from}Q${lerp(from[0], to[0], 0.5)} ${lerp(from[1], to[1], 0.5) + 12 * (1 - pull)} ${to}`,
      );
      string.style.strokeWidth = 3.6 - 2.8 * pull;
      string.style.opacity = held && pull < 1 - i * 0.1 ? 1 : 0;
    });
    const last =
      EAT.from + EAT.every * (Math.floor((t - EAT.from) / EAT.every) + 0.24);
    crumbs(
      r.crumbs,
      mouthAt(W, p),
      t > EAT.from && bite.eaten < 1 ? t - last : -1,
      12,
      0.8,
    );
    return p;
  },
});
