// biome-ignore-all lint/suspicious/useIterableCallbackReturn: the kit's compact style, kept so it can be compared with its source
// biome-ignore-all lint/suspicious/noAssignInExpressions: as above
// Things Tina wears, holds or stands on, and the clips that use them. Ported from tina-kit.
import { TinaLlama } from './rig';

const L = TinaLlama;
const { el, worlds, mouthAt, clamp } = L;
const D = Math.PI / 180;

// ---------- palette ----------
// Brand colours from llama.js / kit.css, plus a few food tones. Each is a CSS variable, so a page can retheme props.
/** The helmet's radius, and where its collar meets the neck. */
const HELMET = { r: 43, collar: '-15 38' };

/** Astro's logo mark, from astro.build/press (viewBox 0 0 85 107). */
const ASTRO = {
  middle: 42.41,
  scale: 1.9,
  paths: [
    'M27.59 91.136c-4.834-4.418-6.246-13.703-4.232-20.429 3.492 4.241 8.33 5.584 13.342 6.343 7.737 1.17 15.336.732 22.523-2.804.822-.405 1.582-.943 2.48-1.489.675 1.957.85 3.932.615 5.943-.573 4.896-3.01 8.678-6.885 11.545-1.55 1.147-3.19 2.172-4.79 3.253-4.917 3.323-6.247 7.22-4.4 12.888.044.139.084.277.183.614-2.51-1.124-4.344-2.76-5.742-4.911-1.475-2.27-2.177-4.78-2.214-7.498-.019-1.322-.019-2.656-.197-3.96-.434-3.178-1.926-4.601-4.737-4.683-2.884-.084-5.166 1.699-5.771 4.507-.046.216-.113.429-.18.68l.004.001Z',
    'M0 69.587s14.314-6.973 28.668-6.973L39.49 29.12c.405-1.62 1.588-2.72 2.924-2.72 1.335 0 2.518 1.1 2.924 2.72L56.16 62.614c17 0 28.668 6.973 28.668 6.973S60.514 3.352 60.467 3.219C59.769 1.261 58.591 0 57.003 0H27.827c-1.588 0-2.718 1.261-3.464 3.22C24.311 3.35 0 69.586 0 69.586Z',
  ],
};

const C = {
  astro: '#17191e',
  orange: '#ec4815',
  orangeDark: '#d13f13',
  navy: '#1d2c6c',
  blue: '#0084ff',
  sky: '#4ba8ff',
  teal: '#2bb5a8',
  seafoam: '#53e9dd',
  grass: '#2fae74',
  ink: '#28252b',
  white: '#ffffff',
  paper: '#fff7ee',
  steel: '#c9d6e6',
  yellow: '#ffc93c',
  bread: '#e8a849',
  crumbTan: '#f1d49a',
  crust: '#c07a2e',
  pretzel: '#a8561f',
  tea: '#b5651d',
  choc: '#5b3220',
  pink: '#ff8fb1',
};
const fill = (c) => `fill:var(--tp-${c},${C[c]})`;
const stroke = (c, w) =>
  `fill:none;stroke:var(--tp-${c},${C[c]});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round`;
const P = (parent, d, style, name) =>
  el('path', { d, style, 'data-name': name || 'prop' }, parent);

// ---------- prop drawings ----------
// Each takes a <g> and draws into it, in local units roughly matching the llama (head ≈ 40 units long).
const DRAW = {
  pretzel(g) {
    // centre of the knot at 0,0, about 44 wide
    const d =
      'M-10 12C-2 4 4-2 6-8C8-16 22-15 20-2C18 10 6 16 0 16C-6 16-18 10-20-2C-22-15-8-16-6-8C-4-2 2 4 10 12';
    P(g, d, stroke('pretzel', 7), 'pretzel');
    for (const [x, y] of [
      [-15, -9],
      [14, -10],
      [-12, 8],
      [12, 9],
      [0, 14],
      [2, -4],
    ]) {
      el(
        'rect',
        {
          x,
          y,
          width: 2.2,
          height: 2.2,
          rx: 0.5,
          style: fill('paper'),
          'data-name': 'salt',
        },
        g,
      );
    }
  },
  pretzelStand(g, H = 146) {
    // pole from the ground (0,0) up to a peg at (0,-H), the peg pointing back (-x)
    el(
      'rect',
      {
        x: -3,
        y: -H,
        width: 6,
        height: H,
        rx: 3,
        style: fill('navy'),
        'data-name': 'stand pole',
      },
      g,
    );
    el(
      'rect',
      {
        x: -22,
        y: -H - 3,
        width: 25,
        height: 5,
        rx: 2.5,
        style: fill('navy'),
        'data-name': 'stand peg',
      },
      g,
    );
    el(
      'rect',
      {
        x: -14,
        y: -3,
        width: 28,
        height: 5,
        rx: 2.5,
        style: fill('navy'),
        'data-name': 'stand foot',
      },
      g,
    );
  },
  beret(g) {
    // sits on the forehead; origin at the band
    P(g, 'M-17 0C-19-10-6-15 4-13C14-11 20-5 18 0Z', fill('navy'), 'beret');
    el(
      'rect',
      {
        x: -1,
        y: -17,
        width: 3,
        height: 5,
        rx: 1.5,
        style: fill('navy'),
        'data-name': 'beret stalk',
      },
      g,
    );
  },
  baguette(g) {
    // held at 0,0; runs from x -38 (back) to x +58 (front)
    el(
      'rect',
      {
        x: -38,
        y: -6,
        width: 96,
        height: 12,
        rx: 6,
        style: fill('bread'),
        'data-name': 'baguette',
      },
      g,
    );
    for (let i = 0; i < 5; i++) {
      P(
        g,
        `M${-24 + i * 17} 3L${-15 + i * 17} -3`,
        stroke('crust', 2.4),
        'baguette score',
      );
    }
  },
  teacup(g) {
    // origin at the bottom centre of the cup
    P(g, 'M-11-17L11-17C11-5 8 0 0 0C-8 0-11-5-11-17Z', fill('sky'), 'teacup');
    el(
      'rect',
      {
        x: -11,
        y: -12,
        width: 22,
        height: 3,
        style: fill('white'),
        'data-name': 'teacup band',
      },
      g,
    );
    P(g, 'M10-13C17-14 17-5 9-5', stroke('sky', 2.6), 'teacup handle');
  },
  saucer(g) {
    el(
      'rect',
      {
        x: -17,
        y: -3,
        width: 34,
        height: 3.5,
        rx: 1.75,
        style: fill('blue'),
        'data-name': 'saucer',
      },
      g,
    );
  },
  teaTable(g) {
    // top at y -120 above the ground (0,0)
    el(
      'rect',
      {
        x: -30,
        y: -122,
        width: 60,
        height: 6,
        rx: 3,
        style: fill('navy'),
        'data-name': 'table top',
      },
      g,
    );
    el(
      'rect',
      {
        x: -3,
        y: -118,
        width: 6,
        height: 116,
        style: fill('navy'),
        'data-name': 'table leg',
      },
      g,
    );
    el(
      'rect',
      {
        x: -16,
        y: -4,
        width: 32,
        height: 5,
        rx: 2.5,
        style: fill('navy'),
        'data-name': 'table foot',
      },
      g,
    );
  },
  steam(g) {
    P(g, 'M0 0C-5-6 5-10 0-16C-5-22 5-26 0-32', stroke('steel', 2.6), 'steam');
  },
  partyHat(g) {
    // origin at the brim centre
    P(g, 'M-11 0L0-30L11 0Z', fill('blue'), 'party hat');
    P(
      g,
      'M-7.3-10L3.6-20.2L7-10.5Z M-11 0L-1.8-5.2L9.5-4.5L11 0Z',
      fill('orange'),
      'party hat stripes',
    );
    el(
      'circle',
      { cx: 0, cy: -31, r: 4.2, style: fill('yellow'), 'data-name': 'pompom' },
      g,
    );
  },
  blower(g) {
    // party blower held at 0,0; the paper tube is scaled by its own group
    el(
      'rect',
      {
        x: -2,
        y: -2.5,
        width: 10,
        height: 5,
        rx: 2,
        style: fill('navy'),
        'data-name': 'blower mouthpiece',
      },
      g,
    );
  },
  blowerTube(g) {
    el(
      'rect',
      {
        x: 0,
        y: -3,
        width: 34,
        height: 6,
        rx: 3,
        style: fill('pink'),
        'data-name': 'blower tube',
      },
      g,
    );
  },
  blowerCurl(g) {
    P(g, 'M0 0C0-7 9-7 9 0C9 5 3 5 3 1', stroke('pink', 6), 'blower curl');
  },
  scarf(g) {
    // two turns round the neck, origin at the front of the throat
    P(g, 'M-36-2C-24 8-10 10 2 4', stroke('blue', 13), 'scarf');
    P(g, 'M-38 10C-26 20-10 22 4 15', stroke('navy', 11), 'scarf second turn');
  },
  scarfTail(g) {
    P(g, 'M0 0C-3 14-1 28-6 44', stroke('blue', 13), 'scarf tail');
    P(g, 'M-3 30L-5 38', stroke('navy', 13), 'scarf stripe');
  },
  snowflake(g) {
    el('circle', { cx: 0, cy: 0, r: 4, style: fill('white') }, g);
  },
  // A glass bubble around the whole head, ears included. Two parts, so the
  // glass and its rim sit in front of her and the collar closes round the neck.
  helmet(g) {
    el(
      'circle',
      {
        cx: 0,
        cy: 0,
        r: HELMET.r,
        style: `${fill('sky')};fill-opacity:.22;stroke:var(--tp-white,#fff);stroke-width:5`,
        'data-name': 'helmet',
      },
      g,
    );
    P(g, 'M-29-15C-24-26-13-33 0-34', stroke('white', 5), 'helmet shine');
    el(
      'rect',
      {
        x: -21,
        y: -6,
        width: 42,
        height: 12,
        rx: 6,
        transform: `translate(${HELMET.collar}) rotate(16)`,
        style: fill('steel'),
        'data-name': 'helmet collar',
      },
      g,
    );
  },
  rocket(g) {
    // Astro's own logo mark, unchanged: nose up, origin at the middle of the nose
    const mark = el(
      'g',
      {
        transform: `scale(${ASTRO.scale}) translate(${-ASTRO.middle} 0)`,
        'data-name': 'Astro logo',
      },
      g,
    );
    for (const d of ASTRO.paths) {
      P(mark, d, fill('astro'), 'Astro logo part');
    }
  },
  flame(g) {
    // points back (-x) from 0,0
    P(g, 'M0-12C-16-12-34-6-50 0C-34 6-16 12 0 12Z', fill('orange'), 'flame');
    P(g, 'M0-7C-10-7-20-3-30 0C-20 3-10 7 0 7Z', fill('yellow'), 'flame core');
  },
  puff(g) {
    el(
      'circle',
      { cx: 0, cy: 0, r: 10, style: fill('white'), 'data-name': 'smoke puff' },
      g,
    );
  },
  star2(g) {
    // a sparkle that shows on a light background: yellow with a white core
    P(
      g,
      'M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z',
      fill('yellow'),
      'sparkle',
    );
    P(
      g,
      'M0-3L.8-.8L3 0L.8 .8L0 3L-.8 .8L-3 0L-.8-.8Z',
      fill('white'),
      'sparkle core',
    );
  },
  star(g) {
    P(
      g,
      'M0-7L1.8-1.8L7 0L1.8 1.8L0 7L-1.8 1.8L-7 0L-1.8-1.8Z',
      fill('white'),
      'star',
    );
  },
  speedLine(g) {
    el(
      'rect',
      {
        x: 0,
        y: -1.5,
        width: 46,
        height: 3,
        rx: 1.5,
        style: fill('white'),
        'data-name': 'speed line',
      },
      g,
    );
  },
  floppy(g) {
    // centred, 26 square
    P(g, 'M-13-13L9-13L13-9L13 13L-13 13Z', fill('navy'), 'floppy disk');
    el(
      'rect',
      {
        x: -7,
        y: -13,
        width: 13,
        height: 8,
        style: fill('steel'),
        'data-name': 'floppy shutter',
      },
      g,
    );
    el(
      'rect',
      {
        x: -9,
        y: 1,
        width: 18,
        height: 10,
        rx: 1,
        style: fill('white'),
        'data-name': 'floppy label',
      },
      g,
    );
  },
  daySign(g) {
    // A-frame board, ground at 0,0, board centre at (0,-62); text set by the clip
    P(g, 'M-22 0L-12-80M22 0L12-80', stroke('navy', 5), 'sign legs');
    el(
      'rect',
      {
        x: -30,
        y: -84,
        width: 60,
        height: 42,
        rx: 6,
        style: fill('navy'),
        'data-name': 'sign board',
      },
      g,
    );
  },
  confetti(g, i) {
    el(
      'rect',
      {
        x: -2.5,
        y: -4,
        width: 5,
        height: 8,
        rx: 1,
        style: fill(
          ['orange', 'blue', 'teal', 'yellow', 'pink', 'navy', 'sky'][i % 7],
        ),
        'data-name': 'confetti',
      },
      g,
    );
  },
  crumb(g, c = 'crust') {
    el(
      'rect',
      {
        x: -2,
        y: -2,
        width: 4,
        height: 4,
        rx: 1,
        style: `${fill(c)};stroke:var(--tp-crust,#c07a2e);stroke-width:.7`,
        'data-name': 'crumb',
      },
      g,
    );
  },
  hoofCap(g) {
    el(
      'rect',
      {
        x: -7.5,
        y: -8,
        width: 15,
        height: 9,
        rx: 3,
        style: fill('navy'),
        'data-name': 'hoof',
      },
      g,
    );
  },
  clog(g) {
    // fits round a hoof; origin at the sole under the hoof centre, toe at +x
    P(g, 'M-9 0L13 0C19 0 19-6 13-8L2-12L-9-12Z', fill('yellow'), 'clog');
    el(
      'circle',
      {
        cx: 9,
        cy: -5,
        r: 2.2,
        style: fill('orange'),
        'data-name': 'clog tulip',
      },
      g,
    );
  },
};

// ---------- attaching ----------
const svgM = (M) => `matrix(${M.map((v) => +v.toFixed(4)).join(' ')})`;
// The two layers inside the rig's root group: behind the far legs, and in front of the near side.
function layers(r) {
  if (!r.propBack) {
    r.propBack = el('g', { 'data-name': 'props behind' });
    r.g.prepend(r.propBack);
    r.propFront = el('g', { 'data-name': 'props in front' }, r.g);
    r.props = [];
  }
  return r;
}
// make: a free prop in any parent (stage coordinates when parent is r.back or r.front).
function make(parent, name, ...args) {
  const g = el('g', { 'data-prop': name }, parent);
  DRAW[name](g, ...args);
  return g;
}
// place: a free prop at x,y, turned and scaled (sy defaults to sx). opacity 0 hides it.
function place(g, x, y, r = 0, sx = 1, sy = sx, opacity = 1) {
  g.setAttribute(
    'transform',
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`,
  );
  g.setAttribute('opacity', +opacity.toFixed(3));
  g.style.display = opacity <= 0 ? 'none' : '';
}
// attach: a prop that follows a bone. o.at is the attach point in rest (logo) coordinates; o.r, o.s, o.x, o.y adjust it
// each frame (set them on the returned handle). layer "front" (default) or "back".
function attach(r, name, bone, o = {}) {
  layers(r);
  const g = make(
    o.layer === 'back' ? r.propBack : r.propFront,
    name,
    ...(o.args || []),
  );
  const h = {
    g,
    bone,
    at: o.at || [0, 0],
    r: o.r || 0,
    s: o.s ?? 1,
    sy: o.sy,
    x: 0,
    y: 0,
    opacity: 1,
  };
  r.props.push(h);
  return h;
}
// sync: call with the pose a clip is about to return. Places every attached prop for that pose. Returns the bone matrices.
function sync(r, pose) {
  const W = worlds(pose);
  for (const h of r.props || []) {
    const M = W[h.bone],
      [ax, ay] = h.at;
    h.g.setAttribute(
      'transform',
      `${svgM(M)} translate(${(ax + h.x).toFixed(2)} ${(ay + h.y).toFixed(2)}) rotate(${h.r.toFixed(2)}) scale(${h.s.toFixed(3)} ${(h.sy ?? h.s).toFixed(3)})`,
    );
    h.g.setAttribute('opacity', +h.opacity.toFixed(3));
    h.g.style.display = h.opacity <= 0 ? 'none' : '';
  }
  return W;
}
// world: where a rest-space point on a bone is on the stage, for this pose (root move included).
function world(W, pose, bone, x, y) {
  const M = W[bone],
    px = M[0] * x + M[2] * y + M[4],
    py = M[1] * x + M[3] * y + M[5],
    R = pose.root || {};
  const rr = (R.r || 0) * D,
    sx = R.sx ?? 1,
    sy = R.sy ?? 1,
    dx = (px - 91.5) * sx,
    dy = (py - 253.7) * sy;
  return [
    dx * Math.cos(rr) - dy * Math.sin(rr) + 91.5 + (R.x || 0),
    dx * Math.sin(rr) + dy * Math.cos(rr) + 253.7 + (R.y || 0),
  ];
}

// ---------- motion helpers (same shapes as llama.js, which keeps its own private) ----------
const EASE = {
  io: (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)),
  lin: (u) => u,
  out: (u) => 1 - (1 - u) * (1 - u),
  in: (u) => u * u,
  back: (u) => {
    const s = 1.9;
    return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2;
  },
};
function k(t, frames) {
  if (t <= frames[0][0]) {
    return frames[0][1];
  }
  for (let i = 1; i < frames.length; i++) {
    const f = frames[i];
    if (t <= f[0]) {
      const g = frames[i - 1],
        u = (t - g[0]) / (f[0] - g[0]);
      return g[1] + (f[1] - g[1]) * EASE[f[2] || 'io'](u);
    }
  }
  return frames[frames.length - 1][1];
}
const win = (t, a, b) => t >= a && t < b;
const bump = (t, a, b) =>
  win(t, a, b) ? Math.sin((Math.PI * (t - a)) / (b - a)) : 0;
const twitch = (t, at, amp = -14) => amp * bump(t, at, at + 0.32);
function chewing(t, a, b, rate = 1.4, amp = 13) {
  if (!win(t, a, b)) {
    return { r: 0, x: 0, nod: 0, mouth: 0 };
  }
  const ph = 2 * Math.PI * rate * (t - a),
    env = clamp((t - a) * 3) * clamp((b - t) * 3),
    r = amp * env * (0.5 - 0.5 * Math.cos(ph));
  return {
    r,
    x: 2.4 * env * Math.sin(ph),
    nod: 1.6 * env * Math.sin(ph + 0.7),
    mouth: r / 40,
  };
}
// add: layer poses. r, x, y add up; every other field (pivots, scales) comes from the last pose that sets it.
function add(...poses) {
  const out = {};
  for (const p of poses) {
    for (const b in p) {
      const v = p[b];
      if (v == null) {
        continue;
      }
      if (typeof v !== 'object') {
        out[b] = v;
        continue;
      }
      const o = out[b] || (out[b] = {});
      for (const f in v) {
        o[f] =
          f === 'r' || f === 'x' || f === 'y'
            ? (o[f] || 0) + (v[f] || 0)
            : v[f];
      }
    }
  }
  return out;
}
const base = (id) => L.CLIPS.find((c) => c.id === id); // reuse an existing move's pose(t, rig)
// a lean towards something in front: 1 = mouth at about (240,103), the reach of the bite move
const lean = (lv) => ({
  body: { r: 4 * lv, y: 8 * Math.max(0, lv) },
  neck: { r: 30 * lv },
  n2: { r: 30 * lv },
  h: { r: -10 * lv },
});
// the dainty raised front hoof (the "pinkie"), 0..1
const pinkie = (u) => ({
  fl: { r: -78 * u, px: 148, py: 168 },
  flk: { r: -42 * u },
});
// pronk one hop, 0..1 over 1.2 s, borrowed from the pronk move
const hop = (u) => base('pronk').pose(clamp(u) * 1.2);
// labels drawn inside a scene (signs, gauges): navy Inter bold, as kit.css .fx
function text(parent, x, y, size, str, color = 'white', anchor = 'middle') {
  const n = el(
    'text',
    {
      x,
      y,
      'text-anchor': anchor,
      style: `${fill(color)};font:800 ${size}px Inter,"Helvetica Neue",Arial,sans-serif`,
      'data-name': 'label',
    },
    parent,
  );
  n.textContent = str;
  return n;
}
// crumbs: a few bits thrown from P at time a (seconds since the bite), falling to the ground
function crumbs(list, P, a, spread = 16, sc = 1) {
  list.forEach((c, i) => {
    const u = a - i * 0.03,
      on = u >= 0 && u < 1.1;
    if (!on) {
      place(c, 0, 0, 0, 1, 1, 0);
      return;
    }
    place(
      c,
      P[0] + (i - (list.length - 1) / 2) * spread * u,
      Math.min(252, P[1] - 18 * u + 220 * u * u),
      u * 320 * (i % 2 ? 1 : -1),
      sc,
      sc,
      clamp(1.6 - u * 1.4),
    );
  });
}
let masks = 0;
// a bite mask on a free prop: returns circles whose r you grow, in the prop's local coordinates
function biteMask(r, g, bites) {
  const id = `tp-bite-${++masks}`,
    defs = el('defs', {}, r.svg),
    m = el(
      'mask',
      {
        id,
        maskUnits: 'userSpaceOnUse',
        x: -200,
        y: -200,
        width: 400,
        height: 400,
      },
      defs,
    );
  el('rect', { x: -200, y: -200, width: 400, height: 400, fill: '#fff' }, m);
  const inner = el('g', {}, g);
  while (g.firstChild !== inner) {
    inner.append(g.firstChild);
  }
  inner.setAttribute('mask', `url(#${id})`);
  return bites.map(([x, y]) =>
    el('circle', { cx: x, cy: y, r: 0, fill: '#000' }, m),
  );
}

// ---------- clips ----------
// Each clip adds: insight (what it illustrates), label (the number shown beside it), still (the time used as the
// reduced-motion still) and shot (a mid-animation time for screenshots). Everything else is as in llama.js.
const NEW = [];
const clip = (c) => {
  NEW.push(c);
  L.CLIPS.push(c);
};

// W1. Germany: bites a pretzel hanging from a market stand, chews, hops, and the pretzel grows back.
// The stand is placed from the pose itself: at the bite the open jaw sits on the pretzel's near edge, whatever the lean.
const PZ = { lean: 1.08, open: 28, hang: 18, R: 27, s: 1.3 };
clip({
  id: 'pretzel',
  n: 'W1',
  title: 'Pretzel bite',
  insight: 'Germany: a top country for editor browsers',
  label: 'Editor browsers in Germany',
  text: 'Eyes a pretzel on a stand, leans in with her jaw wide and bites a piece off. It swings, she chews, does a happy nod, and the pretzel grows back.',
  vb: [-30, -75, 340, 335],
  len: 7,
  loop: 7,
  still: 1.6,
  reducedMotionStill: 1.6,
  shot: 1.55,
  shotTimes: [0.9, 1.3, 1.55, 2.4, 3.6],
  init(r) {
    // where the mouth is at the bite: lean forward, jaw wide
    const bp = add(lean(PZ.lean), { j: { r: PZ.open } }),
      m = mouthAt(worlds(bp), bp);
    const cx = m[0] + PZ.R - 8,
      cy = m[1] + 5; // pretzel centre: its near edge is inside the open jaw
    r.pzPivot = [cx, cy - PZ.hang]; // the peg tip
    place(make(r.back, 'pretzelStand', 255 - r.pzPivot[1] - 1), cx + 22, 255);
    r.pz = make(r.back, 'pretzel');
    r.pzBites = biteMask(r, r.pz, [
      [-17, -6],
      [-12, -15],
      [-20, 4],
    ]);
    r.bit = attach(r, 'crumb', 'j', {
      at: [180, 38],
      args: ['pretzel'],
      s: 1.6,
    });
    r.cr = [0, 1, 2, 3, 4].map(() => make(r.front, 'crumb', 'crumbTan'));
    r.bitePos = [m[0] - 4, m[1] + 2];
  },
  pose(t, r) {
    const BITE = 1.42;
    const lv = k(t, [
      [0.6, 0],
      [1.2, PZ.lean, 'out'],
      [BITE + 0.12, PZ.lean],
      [2.1, 0, 'out'],
    ]);
    const jaw = k(t, [
      [0.7, 0],
      [1.1, PZ.open],
      [1.3, PZ.open],
      [BITE, 3, 'in'],
      [2.1, 3],
      [2.3, 0],
    ]);
    const ch = chewing(t, 2.3, 4.6);
    const tug = k(t, [
      [BITE, 0],
      [BITE + 0.14, -6, 'out'],
      [1.8, 0],
    ]);
    const look = k(t, [
      [0, 0],
      [0.3, -6],
      [0.6, 0],
    ]);
    // the finish is a happy nod with all four hooves down, not a hop: a hop pose tucks the legs
    const nod = bump(t, 4.9, 6.0),
      hp = {
        h: { r: -9 * nod },
        neck: { r: -4 * nod },
        body: { r: -1.5 * nod },
      };
    const p = add(
      lean(lv),
      {
        neck: { r: tug + look },
        h: { r: ch.nod + look },
        j: { r: jaw + ch.r, x: ch.x },
        mouth: ch.r ? ch.mouth : undefined,
        e: { r: twitch(t, BITE, -18) + twitch(t, 4.7, -14) },
        t: { r: twitch(t, 2.6, 16) + twitch(t, 3.1, 12) },
      },
      hp,
    );
    // the pretzel hangs from the peg, swings after the tug, and is bitten at the tear
    const sw =
      t < BITE
        ? 0
        : 16 * Math.exp(-(t - BITE) * 2.6) * Math.sin((t - BITE) * 9);
    const a = sw * D,
      pv = r.pzPivot;
    place(
      r.pz,
      pv[0] - PZ.hang * Math.sin(a),
      pv[1] + PZ.hang * Math.cos(a),
      sw,
      PZ.s,
    );
    const bitten = k(t, [
      [BITE - 0.01, 0],
      [BITE + 0.03, 1, 'out'],
      [6.1, 1],
      [6.8, 0, 'back'],
    ]);
    r.pzBites.forEach((c, i) => c.setAttribute('r', (i ? 6 : 10) * bitten));
    r.bit.opacity = win(t, BITE, 4.2) ? 1 : 0;
    r.bit.s =
      1.6 *
      k(t, [
        [2.3, 1],
        [4.2, 0.2],
      ]);
    crumbs(r.cr, r.bitePos, t - BITE, 16, 2);
    sync(r, p);
    return p;
  },
});

// W2. France: beret on, baguette in the mouth, a little sway, tosses it and catches it, bites the end off.
clip({
  id: 'beret',
  n: 'W2',
  title: 'Beret and baguette',
  insight: 'France: a top country for editor browsers',
  label: 'Editor browsers in France',
  text: 'Sways with a baguette in her teeth, tosses it up, catches it, bites off the end and chews. The beret stays put. The bread grows back.',
  vb: [-60, -95, 360, 355],
  len: 8,
  still: 1.0,
  shot: 2.35,
  init(r) {
    r.beret = attach(r, 'beret', 'h', { at: [168, 22], r: 30, s: 1.55 });
    r.bag = attach(r, 'baguette', 'j', { at: [178, 38], r: 4, layer: 'back' }); // behind the head: the back end is tucked at the mouth, not drawn across the face
    r.bagBites = biteMask(r, r.bag.g, [
      [60, 0],
      [51, -3],
      [51, 4],
    ]);
    r.fly = make(r.front, 'baguette');
    r.ghost = [0, 1].map(() => make(r.front, 'baguette')); // a short smear behind the loaf in the air, so the toss reads
    r.cr = [0, 1, 2, 3].map(() => make(r.front, 'crumb', 'crust'));
  },
  pose(t, r) {
    const sway = Math.sin((2 * Math.PI * t) / 1.25),
      on =
        1 -
        k(t, [
          [1.7, 0],
          [1.9, 1],
          [2.9, 1],
          [3.1, 0],
        ]);
    const toss = k(t, [
      [1.5, 0],
      [1.8, 1, 'out'],
      [2.2, 0.4],
      [2.75, 1, 'out'],
      [3.1, 0],
    ]); // chin up to throw, up again to catch
    const jaw = k(t, [
      [1.75, 0],
      [1.85, 18],
      [2.6, 18],
      [2.8, 3, 'in'],
      [3.6, 3],
      [3.85, 24],
      [4.0, 2, 'in'],
      [4.3, 0],
    ]);
    const ch = chewing(t, 4.3, 6.6);
    const p = add({
      body: { r: 1.2 * sway * on, x: 3 * sway * on },
      neck: { r: 3 * sway * on - 9 * toss },
      h: { r: -2 * sway * on - 18 * toss + ch.nod },
      j: { r: jaw + ch.r, x: ch.x },
      mouth: ch.r ? ch.mouth : undefined,
      e: { r: -10 * toss + twitch(t, 4.0, -16) },
      t: { r: 10 + 8 * sway },
    });
    const air = win(t, 1.85, 2.75),
      u = (t - 1.85) / 0.9;
    r.bag.opacity = air ? 0 : 1; // set before sync, so the held loaf is hidden on the very frame it is in the air
    const W = sync(r, p);
    // in the air: from the mouth at the throw, up and round once, back to the mouth at the catch
    if (air) {
      const m = mouthAt(W, p),
        at = (uu) => [
          m[0] + 10 * Math.sin(Math.PI * uu),
          m[1] - 85 * 4 * uu * (1 - uu),
          4 - 360 * uu,
        ];
      place(r.fly, ...at(u));
      r.ghost.forEach((g, i) => {
        const uu = u - 0.07 * (i + 1),
          a = at(Math.max(0, uu));
        place(
          g,
          a[0],
          a[1],
          a[2],
          1,
          1,
          uu > 0 && u < 0.97 ? 0.28 - 0.12 * i : 0,
        );
      });
    } else {
      place(r.fly, 0, 0, 0, 1, 1, 0);
      r.ghost.forEach((g) => place(g, 0, 0, 0, 1, 1, 0));
    }
    // the bite: the front end goes at 3.95 and grows back near the end
    const bitten = k(t, [
      [3.94, 0],
      [4.0, 1, 'out'],
      [7.0, 1],
      [7.8, 0, 'back'],
    ]);
    r.bagBites.forEach((c, i) => c.setAttribute('r', (i ? 8 : 13) * bitten));
    crumbs(r.cr, world(W, p, 'j', 232, 40), t - 3.98, 10);
    return p;
  },
});

// W3. UK: a cup of tea on a little table. Lifts a hoof daintily (the pinkie), lifts the cup by the rim, sips, sighs.
// The neck stays on one steady line from the first lean to the last: only the head tips for the sip.
const TEA = { lean: 0.86, table: 262 };
clip({
  id: 'teacup',
  n: 'W3',
  title: 'Tea, pinkie hoof up',
  insight: 'UK: a top country for editor browsers',
  label: 'Editor browsers in the UK',
  text: 'Lifts one front hoof high and daintily, picks the cup up by its rim, tips her head back for a sip, puts it down and sighs. Steam curls up the whole time.',
  vb: [-30, -30, 340, 290],
  len: 8,
  loop: 8,
  still: 3.6,
  reducedMotionStill: 3.6,
  shot: 3.4,
  shotTimes: [0.9, 2.0, 3.3, 5.2, 6.2],
  init(r) {
    place(make(r.back, 'teaTable'), TEA.table, 255);
    place(make(r.back, 'saucer'), TEA.table - 6, 133, 0, 1.3);
    r.cup = make(r.front, 'teacup');
    r.steam = [0, 1, 2].map(() => make(r.back, 'steam'));
    r.glint = make(r.front, 'star2');
  },
  pose(t, r) {
    const pk = k(t, [
      [0.4, 0],
      [1.1, 1, 'back'],
      [6.6, 1],
      [7.3, 0],
    ]);
    const lv = k(t, [
      [1.2, 0],
      [2.0, TEA.lean],
      [4.7, TEA.lean],
      [5.5, 0],
    ]); // one steady lean, held for the whole tea
    const sip = k(t, [
      [2.3, 0],
      [2.9, 1],
      [4.0, 1],
      [4.6, 0],
    ]); // the cup tips back while it is held up
    const jaw = k(t, [
      [1.6, 0],
      [1.9, 10],
      [2.2, 2],
      [4.7, 2],
      [4.9, 8],
      [5.1, 0],
    ]);
    const sigh = bump(t, 5.6, 6.6);
    const flick = ((9 * Math.max(0, pk - 0.6)) / 0.4) * Math.sin(t * 7.5); // the raised hoof gives a dainty little wave the whole time it is up
    const p = add(lean(lv), pinkie(pk), {
      flk: { r: flick },
      h: { r: -12 * sip },
      j: { r: jaw },
      e: { r: -24 * sigh + twitch(t, 6.9, -12) },
      body: { sy: 1 + 0.03 * sigh, oy: 250 },
      t: { r: 14 * pk },
    });
    const W = sync(r, p);
    // held between 2.2 and 4.7: the cup hangs from her lips by the near side of its rim, and tips back with the sip
    const CS = 1.3,
      held = k(t, [
        [2.15, 0],
        [2.25, 1],
        [4.65, 1],
        [4.75, 0],
      ]);
    const m = world(W, p, 'j', 181, 37),
      rest = [TEA.table - 6, 130];
    const a = -34 * sip * D,
      rx = -11 * CS,
      ry = -17 * CS; // the rim point in cup space
    const hang = [
      m[0] - (rx * Math.cos(a) - ry * Math.sin(a)),
      m[1] - (rx * Math.sin(a) + ry * Math.cos(a)),
    ];
    const cx = rest[0] + (hang[0] - rest[0]) * held,
      cy = rest[1] + (hang[1] - rest[1]) * held;
    place(r.cup, cx, cy, (a / D) * held, CS);
    r.steam.forEach((s, i) => {
      const u = (t * 0.55 + i / 3) % 1;
      place(
        s,
        cx - 5 + i * 5,
        cy - 26 - 26 * u,
        0,
        0.8,
        0.8,
        Math.sin(Math.PI * u) * 0.9,
      );
    });
    // a small sparkle at the raised hoof, so the pinkie reads
    const hoof = world(W, p, 'flk', 148, 250);
    const tw = 2.5 + 0.5 * Math.sin(t * 6);
    place(r.glint, hoof[0] + 4, hoof[1] - 20, 20 * t, tw, tw, pk > 0.6 ? 1 : 0);
    return p;
  },
});

// W4. Weekends: a sign flips Mon to Fri while saves pop above her, then reads Sat and she naps right through Sunday.
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'];
const DAY_AT = [0, 0.7, 1.4, 2.1, 2.8, 3.5, 6.5, 9.6];
clip({
  id: 'weekend',
  n: 'W4',
  title: 'Weekend nap',
  insight: 'Saves are quiet on weekends',
  label: 'Saves on weekends',
  text: 'Mon to Fri flick past on a sign while she saves, a floppy disk popping up each day. On Sat she folds down and naps through Sun, then gets up for Mon.',
  vb: [-30, -60, 330, 320],
  len: 11,
  still: 6.8,
  shot: 6.8,
  init(r) {
    base('nap').init(r); // its floating z's
    const s = make(r.back, 'daySign');
    place(s, 258, 255);
    r.day = text(s, 0, -55, 22, 'Mon');
    r.saves = [0, 1, 2, 3, 4].map(() => make(r.front, 'floppy'));
  },
  pose(t, r) {
    const d = DAY_AT.findLastIndex((a) => t >= a);
    r.day.textContent = DAYS[Math.max(0, d)];
    // weekdays: a busy nod on each new day. Weekend: the nap move, from 3.1 s on, up again by 10 s
    const napT =
      t < 3.1
        ? 0
        : t < 7.1
          ? t - 3.1 + 0.4
          : t < 8.2
            ? 4.4 + (t - 7.1) * 3.3
            : Math.min(10, 8 + (t - 8.2) * 1.1);
    const nap = base('nap').pose(napT, r);
    const busy = t < 3.5 ? bump(t % 0.7, 0.05, 0.45) : 0;
    r.saves.forEach((s, i) => {
      const u = (t - DAY_AT[i] - 0.1) / 0.6;
      place(
        s,
        214 + i * 2,
        40 - 40 * EASE.out(clamp(u)),
        0,
        0.8,
        0.8,
        win(u, 0, 1) ? Math.sin(Math.PI * u) : 0,
      );
    });
    return add(nap, {
      neck: { r: 6 * busy },
      h: { r: 8 * busy },
      e: { r: -10 * busy },
    });
  },
});

// W6. Astro: helmet on, astride the nose of the Astro logo. Countdown lights, rumble, lift-off, a cruise, a soft landing.
const RIDE = { ground: 412, saddle: [84, 184] };
clip({
  id: 'rocket',
  n: 'W6',
  title: 'Rocket ride',
  insight: 'Astro became the most common starter in July',
  label: 'Astro: the most common starter since July',
  text: 'In a space helmet, astride the Astro rocket. Three lights count down, a rumble, lift-off, a cruise past falling stars, then a soft landing.',
  vb: [-60, -190, 300, 620],
  len: 8,
  loop: 8,
  still: 4.5,
  reducedMotionStill: 4.5,
  shot: 4.6,
  shotTimes: [0.9, 1.9, 3.0, 4.6, 7.8],
  init(r) {
    r.helm = attach(r, 'helmet', 'h', { at: [161, 17] });
    r.flames = [0, 1].map((i) =>
      attach(r, 'flame', 'body', {
        at: [RIDE.saddle[0] - 8 + i * 16, RIDE.saddle[1] + 168],
        layer: 'back',
        r: -90,
      }),
    );
    r.rock = attach(r, 'rocket', 'body', { at: RIDE.saddle, layer: 'back' });
    r.puffs = [0, 1, 2, 3, 4, 5].map(() => make(r.back, 'puff'));
    r.lines = [0, 1, 2, 3, 4].map(() => make(r.back, 'speedLine'));
    r.stars = [0, 1, 2, 3].map(() => make(r.back, 'star'));
    // countdown: three lights, lit one by one, then all green for go
    r.pips = [0, 1, 2].map((i) =>
      el(
        'circle',
        { cx: 54 + i * 30, cy: -60, r: 9, 'data-name': 'countdown light' },
        r.front,
      ),
    );
  },
  pose(t, r) {
    r.pips.forEach((c, i) => {
      const lit = t >= 0.5 + i * 0.5,
        go = t >= 2.0,
        col = go ? 'grass' : lit ? 'orange' : 'steel';
      c.style.fill = `var(--tp-${col},${C[col]})`;
      c.setAttribute(
        'opacity',
        t < 0.4 || t > 2.7 ? 0 : t > 2.3 ? 1 - (t - 2.3) / 0.4 : 1,
      );
    });
    const rumble = win(t, 1.8, 2.5) ? Math.sin(t * 90) * 1.6 : 0;
    const alt = k(t, [
      [2.2, 0],
      [3.3, -90, 'in'],
      [3.8, -100, 'out'],
      [6.4, -100],
      [7.5, -6, 'io'],
      [7.7, 0, 'out'],
      [8, 0],
    ]);
    const bob = win(t, 3.4, 6.6)
      ? 6 * Math.sin((2 * Math.PI * (t - 3.4)) / 1.6)
      : 0;
    const fly = k(t, [
      [2.0, 0],
      [2.6, 1],
      [6.6, 1],
      [7.3, 0],
    ]);
    const sway = fly * Math.sin((2 * Math.PI * (t - 3.4)) / 1.6);
    // legs: gripping the rocket's flanks, hooves trailing out along the fins
    const p = {
      root: { x: rumble, y: alt + bob, r: 1.5 * sway },
      neck: { r: 5 * fly + 2 * sway },
      h: { r: -5 * fly - 2 * sway },
      // there's no wind inside a helmet, so her ears stay up in it
      e: { r: -5 * fly },
      e2: { r: -9 * fly },
      t: { r: -26 * fly + 8 * sway },
      fl: { r: -26 - 3 * sway },
      ffl: { r: -34 - 3 * sway },
      flk: { r: 10 },
      fflk: { r: 14 },
      hl: { r: 20 - 3 * sway },
      fhl: { r: 30 - 3 * sway },
      hlk: { r: -8 },
      fhlk: { r: -12 },
    };
    const lit = fly > 0 ? 0.6 + 0.9 * fly : win(t, 1.8, 2.2) ? 0.35 : 0;
    r.flames.forEach((flame, i) => {
      const flick =
        1 + 0.18 * Math.sin(t * (41 + 6 * i)) + 0.1 * Math.sin(t * 23 + i);
      flame.s = lit * flick;
      flame.opacity = lit > 0 ? 1 : 0;
    });
    sync(r, p);
    r.puffs.forEach((g, i) => {
      const u = ((t - 1.8 - i * 0.18) % 1.4) / 1.4,
        on = win(t, 1.8 + i * 0.18, 3.4),
        side = i % 2 ? 1 : -1;
      place(
        g,
        RIDE.saddle[0] + side * (20 + 90 * u),
        RIDE.ground - 14 - 16 * u,
        0,
        0.8 + 1.1 * u,
        0.8 + 1.1 * u,
        on ? 0.9 * (1 - u) ** 1.6 : 0,
      );
    });
    const cruise = clamp((t - 3.2) * 3) * clamp((6.5 - t) * 3);
    r.lines.forEach((g, i) => {
      const u = (t * 1.9 + i * 0.37) % 1;
      place(g, -40 + i * 64, -190 + 620 * u, 90, 1, 1, cruise * 0.8);
    });
    r.stars.forEach((g, i) => {
      const u = (t * 0.9 + i * 0.29) % 1;
      place(g, -50 + i * 88, -190 + 620 * u, u * 180, 1, 1, cruise);
    });
    return p;
  },
});

// W7. Freshly shorn: shivers in a scarf while it snows. A look to camera, a second of peace, then the shivering starts again.
clip({
  id: 'shorn',
  n: 'W7',
  title: 'Freshly shorn',
  insight: 'What it takes to make coats for everyone who wrote code',
  label: 'Freshly shorn',
  text: 'Shivers in a scarf with her knees knocking while snow falls.',
  vb: [-30, -40, 260, 310],
  len: 6,
  loop: 6,
  still: 1,
  shot: 1,
  init(r) {
    r.scarf = attach(r, 'scarf', 'n2', { at: [160, 74] });
    r.tail = attach(r, 'scarfTail', 'n2', { at: [130, 82] });
    r.snow = Array.from({ length: 16 }, (_, i) =>
      make(i % 2 ? r.front : r.back, 'snowflake'),
    );
  },
  pose(t, r) {
    const cold = t < 4.4 ? 1 : t < 5.4 ? 0.12 : (t - 5.4) / 0.6;
    const shake = cold * Math.sin(t * 58);
    const p = {
      root: { x: 1.3 * shake },
      body: { y: 3 * cold },
      neck: { r: -7 * cold + 0.8 * shake },
      h: { r: 8 * cold - 1.5 * shake },
      j: { r: 5 * cold * Math.abs(Math.sin(t * 29)) },
      e: { r: -20 * cold + 3 * shake },
      e2: { r: -26 * cold - 3 * shake },
      t: { r: 10 * cold + 4 * shake },
      flk: { r: 3 * cold + 3 * shake },
      hlk: { r: -3 * cold - 3 * shake },
      fflk: { r: -3 * shake },
      fhlk: { r: 3 * shake },
    };
    r.tail.r = 14 + 9 * Math.sin((2 * Math.PI * t) / 1.5) + 2 * shake;
    sync(r, p);
    // seamless: each flake falls a whole number of screen heights per loop
    r.snow.forEach((g, i) => {
      const fallen = ((i * 83.1 + (310 * (1 + (i % 2)) * t) / 6) % 310) - 40;
      place(
        g,
        ((i * 61.7) % 260) - 30 + 8 * Math.sin(t * 1.4 + i),
        fallen,
        0,
        0.6 + (i % 3) * 0.3,
        0.6 + (i % 3) * 0.3,
      );
    });
    return p;
  },
});

// W8. Finale: party hat, a party blower that unrolls on the beat, the dance move, and confetti falling in a seamless loop.
clip({
  id: 'confetti',
  n: 'W8',
  title: 'Confetti dance',
  insight: "The finale: that's a wrap",
  label: "That's a wrap on the year",
  text: 'The dance move in a party hat, with a party blower that unrolls on the beat and confetti falling the whole time.',
  vb: [-30, -60, 300, 320],
  get len() {
    return base('dance').len;
  },
  still: 2.2,
  shot: 2.2,
  init(r) {
    r.hat = attach(r, 'partyHat', 'h', { at: [152, 14], r: -14 });
    r.blow = attach(r, 'blower', 'j', { at: [181, 38], r: 10 });
    r.tube = attach(r, 'blowerTube', 'j', { at: [189, 38], r: 10 });
    r.curl = attach(r, 'blowerCurl', 'j', { at: [189, 38], r: 10 });
    r.conf = Array.from({ length: 34 }, (_, i) =>
      make(i % 3 ? r.front : r.back, 'confetti', i),
    );
  },
  pose(t, r) {
    const len = this.len,
      p = base('dance').pose(t, r),
      BEAT = len / 12,
      b = t / BEAT;
    const out = Math.max(0, Math.sin(Math.PI * clamp(((b % 2) - 1) / 1))); // the blower unrolls on every second beat
    r.tube.opacity = out > 0.05 ? 1 : 0;
    r.tube.s = 0.05 + out;
    r.tube.sy = 1;
    r.curl.opacity = out > 0.05 ? 0 : 1;
    sync(r, p);
    // seamless: each piece falls an exact number of screen heights per loop
    r.conf.forEach((g, i) => {
      const h = 340,
        laps = 1 + (i % 2),
        y = ((i * 97.3 + (laps * h * t) / len) % h) - 60,
        x = ((i * 53.7) % 300) - 30 + 10 * Math.sin(t * 2.3 + i);
      place(
        g,
        x,
        y,
        (t * 200 + i * 40) % 360,
        Math.cos(t * (4 + (i % 3)) + i),
        1,
      );
    });
    return p;
  },
});

// W9. Netherlands: the walk move in a pair of yellow clogs on each hoof.
clip({
  id: 'clogs',
  n: 'W9',
  title: 'Clog walk',
  insight: 'Netherlands: a top country for editor browsers',
  label: 'Editor browsers in the Netherlands',
  text: 'The walk move, in yellow clogs. Same paired steps, now with a clip-clop.',
  vb: [-40, -30, 840, 290],
  wide: true,
  ar: '3/1',
  get len() {
    return base('walk').len;
  },
  still: 2,
  shot: 2.3,
  init(r) {
    base('walk').init(r);
    r.clogs = [
      ['flk', 148, 252],
      ['fflk', 148, 252],
      ['hlk', 25, 252],
      ['fhlk', 69, 252],
    ].map(([b, x, y]) =>
      attach(r, 'clog', b, {
        at: [x, y],
        s: 1.35,
        layer: b === 'fflk' || b === 'fhlk' ? 'back' : 'front',
      }),
    );
  },
  pose(t, r) {
    const p = base('walk').pose(t, r);
    sync(r, p);
    return p;
  },
});
export const TinaProps = {
  C,
  DRAW,
  make,
  place,
  attach,
  sync,
  world,
  add,
  k,
  bump,
  win,
  chewing,
  base,
  lean,
  pinkie,
  hop,
  text,
  crumbs,
  CLIPS: NEW,
};
