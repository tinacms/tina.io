// biome-ignore-all lint/suspicious/useIterableCallbackReturn: the kit's compact style, kept so it can be compared with its source
// biome-ignore-all lint/suspicious/noAssignInExpressions: as above
// Things Tina wears, holds or stands on, and the clips that use them. Ported from tina-kit.
import { TinaLlama } from './rig';

const L = TinaLlama;
const { el, worlds, clamp } = L;
const D = Math.PI / 180;

// ---------- palette ----------
// Each is a CSS variable, so a page can retheme props.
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
  navy: '#1d2c6c',
  blue: '#0084ff',
  sky: '#4ba8ff',
  teal: '#2bb5a8',
  white: '#ffffff',
  paper: '#fff7ee',
  steel: '#c9d6e6',
  yellow: '#ffc93c',
  crumbTan: '#f1d49a',
  crust: '#c07a2e',
  pretzel: '#a8561f',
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
};

// ---------- attaching ----------
const svgM = (M) => `matrix(${M.map((v) => +v.toFixed(4)).join(' ')})`;
// The two layers inside the rig's root group: behind the far legs, and in front of the near side.
function layers(r) {
  if (!r.propBack) {
    r.propBack = el('g', { 'data-name': 'props behind' });
    r.g.prepend(r.propBack);
    // between the far legs and the body: what the far feet wear, and what she
    // holds in her mouth, so her near lip and cheek cover the end she grips
    r.propMid = el('g', { 'data-name': 'props in the middle' });
    r.e2.before(r.propMid);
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
// each frame (set them on the returned handle). layer "front" (default), "mid" (over the far legs, behind her face: for anything in her mouth) or "back".
function attach(r, name, bone, o = {}) {
  layers(r);
  const g = make(
    { back: r.propBack, mid: r.propMid }[o.layer] || r.propFront,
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
// ---------- clips ----------
// Each clip adds: insight (what it illustrates), label (the number shown beside it), still (the time used as the
// reduced-motion still) and shot (a mid-animation time for screenshots). Everything else is as in llama.js.
const NEW = [];
const clip = (c) => {
  NEW.push(c);
  L.CLIPS.push(c);
};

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

// W6. Astro: helmet on, surfing the Astro logo. The logo lies on its side, nose first. Its long edge slopes down to
// the nose, so she leans by the same angle and all four hooves stay planted.
const SURF = { nose: [182, 279.5], turn: 68.2, tail: [8, 350], lean: 21.8 };
clip({
  id: 'rocket',
  n: 'W6',
  title: 'Rocket ride',
  insight: 'Astro became the most common starter in July',
  label: 'Astro: the most common starter since July',
  text: 'In a space helmet, standing on the Astro logo as it flies along. Her tail streams out behind while stars go by.',
  vb: [-110, -45, 340, 460],
  len: 4.8,
  loop: 4.8,
  still: 0.4,
  shot: 0.4,
  init(r) {
    r.helm = attach(r, 'helmet', 'h', { at: [161, 17] });
    // Both hang from her root, not her body, so her hooves never leave the logo.
    r.flame = make(r.propBack, 'flame');
    place(make(r.propBack, 'rocket'), ...SURF.nose, SURF.turn);
    r.lines = [0, 1, 2, 3, 4].map(() => {
      const line = make(r.back, 'speedLine');
      line.firstChild.setAttribute('style', fill('steel'));
      return line;
    });
    r.stars = [0, 1, 2].map(() => make(r.back, 'star2'));
  },
  pose(t, r) {
    const sway = Math.sin((2 * Math.PI * t) / 2.4);
    const late = Math.sin((2 * Math.PI * t) / 2.4 - 0.9);
    const p = {
      root: { y: 7 * sway, r: SURF.lean + 2.5 * late },
      neck: { r: -12 + 2.5 * late },
      h: { r: -6 - 2 * late },
      // there's no wind inside a helmet, so her ears stay up in it
      e: { r: -4 },
      e2: { r: -8 },
      t: { r: -30 + 9 * Math.sin((2 * Math.PI * t) / 0.8) },
    };
    const flick = 1.5 + 0.22 * Math.sin(t * 41.9) + 0.12 * Math.sin(t * 23.6);
    place(r.flame, ...SURF.tail, SURF.turn - 90, flick);
    sync(r, p);
    // seamless: everything passes a whole number of times per loop
    r.lines.forEach((g, i) => {
      const u = ((t * 5) / 4.8 + i * 0.37) % 1;
      place(g, 240 - 400 * u, 20 + i * 88, 0, 1, 1, Math.sin(Math.PI * u));
    });
    r.stars.forEach((g, i) => {
      const u = ((t * 2) / 4.8 + i * 0.41) % 1;
      place(
        g,
        240 - 360 * u,
        i * 150,
        u * 180,
        1.4,
        1.4,
        Math.sin(Math.PI * u),
      );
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
    r.blow = attach(r, 'blower', 'j', { at: [181, 38], r: 10, layer: 'mid' });
    r.tube = attach(r, 'blowerTube', 'j', {
      at: [189, 38],
      r: 10,
      layer: 'mid',
    });
    r.curl = attach(r, 'blowerCurl', 'j', {
      at: [189, 38],
      r: 10,
      layer: 'mid',
    });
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
  lean,
  text,
  crumbs,
  CLIPS: NEW,
};
