// What the ten country scenes share: one stage size, so every llama is the
// same height, a palette that shows up on the night sky, and food that gets
// shorter as she eats it.
import { TinaProps } from '../props';
import { TinaLlama } from '../rig';

export const { el, worlds, mouthAt, clamp, APART, frontLeg } = TinaLlama;
export const { make, place, attach, sync, world, add, k, bump, win } =
  TinaProps;
export const { chewing, lean, crumbs, DRAW, text } = TinaProps;

/** The viewBox of every country scene. The ground is at y 255. */
export const STAGE = [-70, -50, 440, 312];
export const GROUND = 255;
export const RAD = Math.PI / 180;

export const INK = {
  llama: '#ec4815',
  white: '#ffffff',
  cream: '#fff3dc',
  snow: '#dbe7f5',
  shade: '#b9c8dc',
  wood: '#e2b071',
  woodDark: '#b27a3c',
  bread: '#eeb35a',
  crust: '#bd7427',
  brown: '#7a4a24',
  dark: '#3a2417',
  black: '#28252b',
  red: '#d9263c',
  redDark: '#a5162a',
  blue: '#2f7de1',
  blueDark: '#1c4fa1',
  water: '#5bb8f5',
  waterLight: '#c5e8ff',
  green: '#3fae6d',
  greenDark: '#26804c',
  yellow: '#ffc93c',
  camel: '#dcb784',
};

// ---------- drawing ----------
export const shape = (parent, d, fill, name = 'prop') =>
  el('path', { d, style: `fill:${fill}`, 'data-name': name }, parent);
export const line = (parent, d, colour, width, name = 'prop') =>
  el(
    'path',
    {
      d,
      style: `fill:none;stroke:${colour};stroke-width:${width};stroke-linecap:round;stroke-linejoin:round`,
      'data-name': name,
    },
    parent,
  );
export const oval = (parent, cx, cy, rx, ry, fill, name = 'prop') =>
  el(
    'ellipse',
    { cx, cy, rx, ry, style: `fill:${fill}`, 'data-name': name },
    parent,
  );
export const box = (parent, x, y, width, height, rx, fill, name = 'prop') =>
  el(
    'rect',
    { x, y, width, height, rx, style: `fill:${fill}`, 'data-name': name },
    parent,
  );

/** A wooden table whose top is at `y` and whose feet are on the ground. */
export function table(parent, x, y, width) {
  const g = el('g', { 'data-name': 'table' }, parent);
  const half = width / 2;
  for (const side of [-1, 1]) {
    line(
      g,
      `M${x + side * (half - 16)} ${y + 6}L${x + side * (half - 8)} ${GROUND - 3}`,
      INK.woodDark,
      6,
      'table leg',
    );
  }
  box(g, x - half, y, width, 8, 4, INK.wood, 'table top');
  return g;
}

/**
 * A swing about her mouth. Angles are measured the way SVG does: 0 points
 * ahead, 90 straight down. A stick meets the ball while its angle is falling,
 * so its face is moving forward and up, the way the ball then leaves.
 */
export const along = ([x, y], angle, length, across = 0) => [
  x + length * Math.cos(angle * RAD) - across * Math.sin(angle * RAD),
  y + length * Math.sin(angle * RAD) + across * Math.cos(angle * RAD),
];

/** An SVG path along a function of u, 0 to 1. */
export function trace(at, steps = 24) {
  const points = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
}

let ids = 0;
export const uniqueId = (name) => `tina-${name}-${++ids}`;

// ---------- numbers ----------
export const lerp = (a, b, u) => a + (b - a) * u;
export const mod = (a, n) => ((a % n) + n) % n;
/** A quick pop from 0 to 1 that overshoots a little. */
export const pop = (u) => {
  const v = clamp(u) - 1;
  return clamp(u) === 0 ? 0 : 1 + 2.9 * v ** 3 + 1.9 * v ** 2;
};

// ---------- matrices ----------
const mul = (A, B) => [
  A[0] * B[0] + A[2] * B[1],
  A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3],
  A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4],
  A[1] * B[4] + A[3] * B[5] + A[5],
];
/** How far a bone is turned, in degrees. Subtract it to keep a prop level. */
export const turnOf = (W, bone) => Math.atan2(W[bone][1], W[bone][0]) / RAD;

/**
 * Where an attached prop would be for a pose, as a transform for a free prop.
 * Food waits on the table at the exact spot her mouth will take it from.
 */
export function transformAt(pose, handle) {
  const [ax, ay] = handle.at;
  const a = handle.r * RAD;
  const local = [
    Math.cos(a) * handle.s,
    Math.sin(a) * handle.s,
    -Math.sin(a) * (handle.sy ?? handle.s),
    Math.cos(a) * (handle.sy ?? handle.s),
    ax + handle.x,
    ay + handle.y,
  ];
  const M = mul(worlds(pose)[handle.bone], local);
  const root = pose.root || {};
  M[4] += root.x || 0;
  M[5] += root.y || 0;
  return `matrix(${M.map((v) => v.toFixed(4)).join(' ')})`;
}

// ---------- what she wears ----------
/** Folds her own ears flat, so a hat fits. Pair it with `hatEar`. */
export const EARS_IN = { e: { sx: 0.4, sy: 0.1, ox: 150, oy: 21 } };
/**
 * An ear that stands up through a hat, at `[x, y, turn]`. Her far ear is
 * attached before the hat, so the crown hides most of it, and her near ear after.
 */
export function hatEar(r, [x, y, turn], size = 1) {
  const ear = attach(r, 'hatEar', 'h', { at: [x, y], r: turn, s: size });
  ear.rest = turn;
  return ear;
}
DRAW.hatEar = (g) => {
  oval(g, 0, 0, 7, 2.6, INK.black, 'slit in the hat');
  shape(
    g,
    'M-5.5 1C-8-9-4-20 4-27C8-18 9-7 5.5 1C2 2.4-2 2.4-5.5 1Z',
    INK.llama,
    'ear',
  );
};

/**
 * A garment round her middle, in the logo's own coordinates. Put it on the
 * `body` bone at [0, 0]. `hem` is how far it hangs below her belly.
 */
export const bodice = (hem) =>
  `M37 125C66 124 97 122 116 109C126 126 133 148 133 ${188 + hem}` +
  `C120 ${193 + hem} 100 ${191 + hem} 88 ${191 + hem}C70 ${191 + hem} 56 ${193 + hem} 36 ${196 + hem}` +
  `C32 172 30 146 37 125Z`;

/**
 * Puts a shoe on every hoof. The two far shoes go behind the near legs. Draw
 * the shoe with 0,0 on the ground under the hoof and the toe along +x.
 * Returns `level(W)`: call it before `sync` and planted soles stay flat.
 */
export function shoes(r, name) {
  // Each leg meets the ground at its own slant, so each shoe has its own spot.
  const pairs = [
    ['fflk', 148, 'mid'],
    ['fhlk', 73, 'mid'],
    ['flk', 148, 'front'],
    ['hlk', 34, 'front'],
  ].map(([bone, x, layer]) => attach(r, name, bone, { at: [x, 253.7], layer }));
  return (W) => {
    for (const shoe of pairs) {
      const M = W[shoe.bone];
      const [x, y] = shoe.at;
      const height = 253.7 - (M[1] * x + M[3] * y + M[5]);
      const turn = turnOf(W, shoe.bone);
      const tilt = turn * lerp(0, 0.6, clamp((height - 1) / 14));
      // Lift whichever end would go through the floor.
      const dip = Math.max(0, Math.abs(Math.sin(tilt * RAD)) * 26 - height);
      shoe.r = tilt - turn;
      shoe.x = -Math.sin(turn * RAD) * dip;
      shoe.y = -Math.cos(turn * RAD) * dip;
    }
  };
}

// ---------- food ----------
/** How far behind her lips the bitten end is, so no gap shows at her mouth. */
export const INSIDE = 7;
/**
 * Makes a prop edible. The food lies along +x with her lips at x 0, and
 * `eat(n)` moves it in by n units: what is past her teeth is gone. Attach it
 * on the `mid` layer, and eat its length plus `INSIDE` to finish it.
 */
export function edible(r, g) {
  const id = uniqueId('bite');
  const mask = el(
    'mask',
    {
      id,
      maskUnits: 'userSpaceOnUse',
      x: -300,
      y: -300,
      width: 600,
      height: 600,
    },
    el('defs', {}, r.svg),
  );
  const left = el(
    'rect',
    { x: -300, y: -300, width: 600, height: 600, fill: '#fff' },
    mask,
  );
  const bites = [
    [-1, -13],
    [1, -4.5],
    [0, 4.5],
    [-1, 13],
  ].map(([x, y]) =>
    el('circle', { cx: x - INSIDE, cy: y, r: 0, fill: '#000' }, mask),
  );
  const food = el('g', {});
  food.append(...g.childNodes);
  const cut = el('g', { mask: `url(#${id})` }, g);
  cut.append(food);
  return (eaten) => {
    const bitten = eaten > 0.5;
    left.setAttribute('x', bitten ? -INSIDE : -300);
    for (const c of bites) {
      c.setAttribute('r', bitten ? 5.4 : 0);
    }
    food.setAttribute('transform', `translate(${(-eaten).toFixed(2)} 0)`);
  };
}

/**
 * Mouthfuls: from `start`, one bite every `every` seconds, `count` of them.
 * Gives the jaw, a head nod and how much is eaten (0 to 1).
 */
export function mouthfuls(t, start, every, count) {
  const at = (t - start) / every;
  const n = Math.floor(at);
  if (at < 0 || n >= count) {
    return { jaw: 0, x: 0, nod: 0, eaten: at < 0 ? 0 : 1 };
  }
  const u = at - n;
  // The jaw opens wide, snaps shut on the bite, then chews twice.
  const open = k(u, [
    [0, 0],
    [0.16, 24, 'out'],
    [0.26, 2, 'in'],
    [0.32, 2],
  ]);
  const grind =
    u > 0.32
      ? (0.5 - 0.5 * Math.cos(((u - 0.32) / 0.68) * 4 * Math.PI)) * 11
      : 0;
  return {
    jaw: open + grind,
    x: u > 0.32 ? 2 * Math.sin(((u - 0.32) / 0.68) * 4 * Math.PI) : 0,
    nod: 5 * bump(u, 0.12, 0.4),
    eaten: (n + clamp((u - 0.18) / 0.1)) / count,
  };
}

/** All four hooves down, with the two front ones apart so both can be seen. */
export const STANDING = {
  fl: frontLeg(APART.near, 0),
  ffl: frontLeg(APART.far, 0),
};

/** Registers a country scene on the shared stage. */
export const scene = (clip) => TinaLlama.CLIPS.push({ vb: STAGE, ...clip });
