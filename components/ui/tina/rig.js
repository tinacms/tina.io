// biome-ignore-all lint/suspicious/useIterableCallbackReturn: the kit's compact style, kept so it can be compared with its source
// biome-ignore-all lint/suspicious/noAssignInExpressions: as above
// Tina, the llama from the logo, drawn as one flat shape and bent by a small bone rig.
// Ported from the owner's tina-kit. Each entry in CLIPS is a move: init(rig) once, then render(rig, pose(t, rig)).
// Use it through TinaClip.tsx, which loads it on demand.

// ---------- rig ----------
// Bones: [parent, pivotX, pivotY]. Legs hang from the root, not the body, so hooves stay planted when the body moves.
const BONES = {
  body: [null, 95, 185],
  neck: ['body', 156, 132],
  ch: ['body', 150, 150],
  n2: ['neck', 150, 72],
  h: ['n2', 152, 32],
  e: ['h', 163, 16],
  e2: ['h', 163, 16],
  j: ['h', 165, 37],
  t: ['body', 16, 152],
  fl: [null, 132, 192],
  hl: [null, 32, 206],
  ffl: [null, 132, 192],
  fhl: [null, 54, 203],
  // knees (front) and hocks (hind) fold the lower leg when a hoof swings forward
  flk: ['fl', 131, 217],
  hlk: ['hl', 22, 221],
  fflk: ['ffl', 131, 217],
  fhlk: ['fhl', 54, 226],
};
const ORDER = Object.keys(BONES);
const CHEST = 0.5; // the chest follows part of the neck turn, so a lowered neck does not leave a notch
const MOUTH_REST = [181.69, 34.98],
  MOUTH_IN = [174.2, 36.4];

// Path data in the logo's own coordinates (viewBox 0 0 183 253.71). "C" takes 3 points, "L" one.
// Each point: [x, y, "bone weight bone weight"]. A bare bone name means weight 1.
const P = (x, y, w) => [x, y, w];
const MAIN = [
  ['M', P(115.68, 110.87, 'body')],
  [
    'C',
    P(124.2, 104.76, 'body .6 neck .4'),
    P(129.1, 87.6, 'neck'),
    P(132.54, 69.27, 'neck .5 n2 .5'),
  ],
  [
    'C',
    P(135.98, 50.93, 'n2'),
    P(137.96, 31.41, 'n2 .4 h .6'),
    P(140.63, 20.58, 'h'),
  ],
  ['C', P(145.97, -1.09, 'h .5 e .5'), P(168.04, 0, 'e'), P(168.04, 0, 'e')],
  ['C', P(168.04, 0, 'e'), P(162.31, 9.97, 'e .6 h .4'), P(164.65, 17.42, 'h')],
  ['C', P(166.99, 24.86, 'h'), P(183, 31.52, 'h'), P(183, 31.52, 'h')],
  ['L', P(181.97, 34.25, 'h')],
  ['L', P(181.69, 34.98, 'mouth')],
  ['L', P(181.41, 35.71, 'j')],
  ['L', P(179.55, 40.63, 'j')],
  [
    'C',
    P(179.55, 40.63, 'j'),
    P(172.34, 39.71, 'j'),
    P(168.05, 48.29, 'j .5 h .5'),
  ],
  [
    'C',
    P(162.45, 59.5, 'j .1 h .2 n2 .7'),
    P(164.53, 81.47, 'n2 .5 neck .5'),
    P(168.01, 100.65, 'neck'),
  ],
  [
    'C',
    P(171.49, 119.82, 'neck .8 ch .2'),
    P(176.37, 136.19, 'neck .35 ch .65'),
    P(176.37, 136.19, 'neck .35 ch .65'),
  ],
  [
    'C',
    P(176.37, 136.19, 'neck .35 ch .65'),
    P(168.53, 147.32, 'ch .8 body .2'),
    P(160.69, 162.64, 'ch .3 body .5 fl .2'),
  ],
  [
    'C',
    P(152.85, 177.96, 'body .4 fl .6'),
    P(145.01, 197.48, 'fl'),
    P(145.01, 214.24, 'fl'),
  ],
  [
    'C',
    P(145.01, 235.72, 'flk'),
    P(155.18, 253.72, 'flk'),
    P(155.18, 253.72, 'flk'),
  ],
  ['L', P(140.91, 253.72, 'flk')],
  [
    'C',
    P(140.91, 253.72, 'flk'),
    P(119.98, 228.81, 'flk .6 fl .4'),
    P(115.69, 216.37, 'fl'),
  ],
  [
    'C',
    P(111.4, 203.92, 'fl'),
    P(113.11, 191.47, 'fl .5 body .5'),
    P(113.11, 191.47, 'fl .4 body .6'),
  ],
  [
    'C',
    P(113.11, 191.47, 'body .7 fl .3'),
    P(90.36, 190.18, 'body'),
    P(70.19, 191.47, 'body'),
  ],
  [
    'C',
    P(50.02, 192.76, 'body .8 hl .2'),
    P(36.56, 210.1, 'hl .7 body .3'),
    P(34.14, 219.8, 'hl'),
  ],
  [
    'C',
    P(31.71, 229.5, 'hlk .5 hl .5'),
    P(30.71, 253.72, 'hlk'),
    P(30.71, 253.72, 'hlk'),
  ],
  ['L', P(19.43, 253.72, 'hlk')],
  [
    'C',
    P(12.56, 232.53, 'hlk'),
    P(7.11, 224.94, 'hlk .5 hl .5'),
    P(10.07, 214.24, 'hl .8 body .2'),
  ],
  [
    'C',
    P(18.26, 184.61, 'body .6 hl .4'),
    P(16.65, 167.8, 'body'),
    P(14.76, 160.31, 'body'),
  ],
  [
    'C',
    P(12.86, 152.82, 'body .5 t .5'),
    P(0.02, 146.29, 't'),
    P(0.02, 146.29, 't'),
  ],
  [
    'C',
    P(6.31, 133.47, 't .6 body .4'),
    P(16.44, 127.22, 'body'),
    P(40.37, 126.67, 'body'),
  ],
  [
    'C',
    P(68, 126.03, 'body'),
    P(98.68, 123.1, 'body'),
    P(115.68, 110.87, 'body'),
  ],
];
// The far front leg sits exactly behind the near one at rest, so the logo looks unchanged.
const FAR_FRONT = [
  ['M', P(147, 182, 'body .5 ffl .5')],
  ['C', P(146, 195, 'ffl'), P(145.01, 205, 'ffl'), P(145.01, 214.24, 'ffl')],
  [
    'C',
    P(145.01, 235.72, 'fflk'),
    P(155.18, 253.72, 'fflk'),
    P(155.18, 253.72, 'fflk'),
  ],
  ['L', P(140.91, 253.72, 'fflk')],
  [
    'C',
    P(140.91, 253.72, 'fflk'),
    P(119.98, 228.81, 'fflk .6 ffl .4'),
    P(115.69, 216.37, 'ffl'),
  ],
  [
    'C',
    P(111.4, 203.92, 'ffl'),
    P(113.11, 191.47, 'ffl .5 body .5'),
    P(113.11, 191.47, 'ffl .4 body .6'),
  ],
  [
    'C',
    P(125, 182, 'body'),
    P(140, 180, 'body'),
    P(147, 182, 'body .5 ffl .5'),
  ],
];
// The logo's second hind leg (its second path).
const FAR_HIND = [
  ['M', P(44.11, 212.99, 'fhl .6 body .4')],
  [
    'C',
    P(44.11, 212.99, 'fhl .6 body .4'),
    P(47.03, 239.97, 'fhlk .6 fhl .4'),
    P(62.51, 253.71, 'fhlk'),
  ],
  ['L', P(75.78, 253.71, 'fhlk')],
  [
    'C',
    P(62.51, 238.67, 'fhlk .7 fhl .3'),
    P(61.07, 199.48, 'fhl .5 body .5'),
    P(61.07, 199.48, 'fhl .5 body .5'),
  ],
  [
    'C',
    P(54.32, 201.68, 'fhl .5 body .5'),
    P(44.97, 209.55, 'fhl .6 body .4'),
    P(44.11, 212.99, 'fhl .6 body .4'),
  ],
];
// The far ear sits exactly behind the near one and follows it, until a pose gives it its own angle.
const FAR_EAR = [
  ['M', P(140.63, 20.58, 'h')],
  ['C', P(145.97, -1.09, 'h .5 e2 .5'), P(168.04, 0, 'e2'), P(168.04, 0, 'e2')],
  [
    'C',
    P(168.04, 0, 'e2'),
    P(162.31, 9.97, 'e2 .6 h .4'),
    P(164.65, 17.42, 'h'),
  ],
];
for (const shape of [MAIN, FAR_FRONT, FAR_HIND, FAR_EAR]) {
  for (const seg of shape) {
    for (let i = 1; i < seg.length; i++) {
      const p = seg[i],
        w = p[2].split(' '),
        out = [];
      if (w[0] === 'mouth') {
        p.mouth = true;
        out.push(['h', 1]);
      } else {
        for (let k = 0; k < w.length; k += 2) {
          out.push([w[k], w[k + 1] ? +w[k + 1] : 1]);
        }
      }
      p.w = out;
    }
  }
}

const D = Math.PI / 180;
const mul = (A, B) => [
  A[0] * B[0] + A[2] * B[1],
  A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3],
  A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4],
  A[1] * B[4] + A[3] * B[5] + A[5],
];
const app = (M, x, y) => [
  M[0] * x + M[2] * y + M[4],
  M[1] * x + M[3] * y + M[5],
];
const T = (x, y) => [1, 0, 0, 1, x, y];
const about = (M, x, y) => mul(T(x, y), mul(M, T(-x, -y)));

function worlds(pose) {
  const W = {};
  for (const b of ORDER) {
    const q =
        pose[b] ||
        (b === 'ch' && pose.neck
          ? { r: (pose.neck.r || 0) * CHEST }
          : b === 'e2' && pose.e) ||
        {},
      parent = BONES[b][0],
      px = q.px ?? BONES[b][1],
      py = q.py ?? BONES[b][2];
    const r = (q.r || 0) * D,
      c = Math.cos(r),
      s = Math.sin(r);
    let L = about([q.sx ?? 1, 0, 0, q.sy ?? 1, 0, 0], q.ox ?? px, q.oy ?? py);
    L = mul(about([c, s, -s, c, 0, 0], px, py), L);
    L = mul(T(q.x || 0, q.y || 0), L);
    W[b] = parent ? mul(W[parent], L) : L;
  }
  return W;
}
function deform(p, W, open) {
  let x = p[0],
    y = p[1];
  if (p.mouth) {
    x += (MOUTH_IN[0] - x) * open;
    y += (MOUTH_IN[1] - y) * open;
  }
  let X = 0,
    Y = 0;
  for (const [b, w] of p.w) {
    const q = app(W[b], x, y);
    X += q[0] * w;
    Y += q[1] * w;
  }
  return [X, Y];
}
// The logo has a sharp corner at the chest. A lowered neck turns it into a notch,
// so the curve from mid-neck to the front leg becomes one smooth arch as the neck bends (amount 0 keeps the exact logo).
const CHEST_SEG = MAIN.findIndex(
  (s) => s[3] && s[3][0] === 176.37 && s[3][1] === 136.19,
);
const unit = (a, b) => {
  const x = a[0] - b[0],
    y = a[1] - b[1],
    n = Math.hypot(x, y) || 1;
  return [x / n, y / n];
};
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const split = (c, t) => {
  const [p0, p1, p2, p3] = c,
    a = lerp(p0, p1, t),
    b = lerp(p1, p2, t),
    e = lerp(p2, p3, t),
    f = lerp(a, b, t),
    g = lerp(b, e, t),
    m = lerp(f, g, t);
  return [
    [p0, a, f, m],
    [m, g, e, p3],
  ];
};
// One cubic from A0 to A2 that keeps the tangents of the neighbouring segments.
function arc(A0, h0, A2, h2, tight) {
  const L = Math.hypot(A2[0] - A0[0], A2[1] - A0[1]) * tight,
    u0 = unit(A0, h0),
    u2 = unit(A2, h2);
  return [
    A0,
    [A0[0] + u0[0] * L, A0[1] + u0[1] * L],
    [A2[0] - u2[0] * L, A2[1] - u2[1] * L],
    A2,
  ];
}
// Nodes where two cubics meet with no corner in the logo: [segment that ends there, segment that starts there].
const SMOOTH = new Map();
function smoothNodes(shape) {
  if (SMOOTH.has(shape)) {
    return SMOOTH.get(shape);
  }
  const out = [],
    n = shape.length;
  for (let a = 1; a < n; a++) {
    const b = a === n - 1 ? 1 : a + 1,
      A = shape[a],
      B = shape[b];
    if (A[0] !== 'C' || B[0] !== 'C') {
      continue;
    }
    const node = A[3],
      hi = A[2],
      ho = B[1];
    if (
      Math.hypot(node[0] - hi[0], node[1] - hi[1]) < 0.5 ||
      Math.hypot(ho[0] - node[0], ho[1] - node[1]) < 0.5
    ) {
      continue;
    }
    const ui = unit(node, hi),
      uo = unit(ho, node);
    if (ui[0] * uo[0] + ui[1] * uo[1] > 0.985) {
      out.push([a, b]); // within about 10 degrees of straight
    }
  }
  SMOOTH.set(shape, out);
  return out;
}
function pathOf(shape, W, open, round = 0, dorsal = 0) {
  const pts = shape.map((seg) => seg.slice(1).map((p) => deform(p, W, open)));
  if (round > 0 && shape === MAIN) {
    // Redraw neck-middle -> chest -> front leg as one cubic, then split it back into the 3 segments.
    const i = CHEST_SEG;
    const [s1, rest] = split(
      arc(pts[i - 1][2], pts[i - 1][1], pts[i + 2][2], pts[i + 2][1], 0.45),
      1 / 3,
    );
    const [s2, s3] = split(rest, 0.5);
    [s1, s2, s3].forEach((c, k) => {
      for (let m = 0; m < 3; m++) {
        pts[i + k][m] = lerp(pts[i + k][m], c[m + 1], round);
      }
    });
  }
  if (dorsal > 0 && shape === MAIN) {
    // A lowered neck: bones alone squash and stretch the back of the neck, because it turns so far.
    // First redraw withers -> head as one cubic, which keeps a withers. Then pull part way to one cubic
    // from mid-back -> head, so the withers is a soft rise, not a hump, and the neck does not start at the rump.
    const n = MAIN.length - 1;
    const [w1, w2] = split(
      arc(pts[n][2], pts[n][1], pts[2][2], pts[2][1], 0.45),
      0.45,
    );
    for (let m = 0; m < 3; m++) {
      pts[1][m] = lerp(pts[1][m], w1[m + 1], dorsal);
      pts[2][m] = lerp(pts[2][m], w2[m + 1], dorsal);
    }
    const [s1, rest] = split(
      arc(pts[n - 1][2], pts[n - 1][1], pts[2][2], pts[2][1], 0.36),
      0.42,
    );
    const [s2, s3] = split(rest, 0.5),
      mix = 0.55 * dorsal;
    for (let m = 0; m < 3; m++) {
      pts[n][m] = lerp(pts[n][m], s1[m + 1], mix);
      pts[1][m] = lerp(pts[1][m], s2[m + 1], mix);
      pts[2][m] = lerp(pts[2][m], s3[m + 1], mix);
    }
    pts[0][0] = pts[n][2];
  }
  // Blended weights bend a smooth node into a kink. Line its two handles up again, each one keeping its length.
  for (const [a, b] of smoothNodes(shape)) {
    const node = pts[a][2],
      hi = pts[a][1],
      ho = pts[b][0];
    const li = Math.hypot(node[0] - hi[0], node[1] - hi[1]),
      lo = Math.hypot(ho[0] - node[0], ho[1] - node[1]);
    const ui = unit(node, hi),
      uo = unit(ho, node),
      u = unit([ui[0] + uo[0], ui[1] + uo[1]], [0, 0]);
    pts[a][1] = [node[0] - u[0] * li, node[1] - u[1] * li];
    pts[b][0] = [node[0] + u[0] * lo, node[1] + u[1] * lo];
  }
  let d = '';
  shape.forEach(
    (seg, k) =>
      (d +=
        seg[0] +
        pts[k].map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(' ')),
  );
  return `${d}Z`;
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function render(rig, pose) {
  const W = worlds(pose),
    open = pose.mouth ?? clamp((pose.j?.r || 0) / 16);
  const nr = pose.neck?.r || 0;
  rig.main.setAttribute(
    'd',
    pathOf(MAIN, W, open, clamp(nr / 22), clamp((nr - 30) / 50)),
  );
  rig.e2.setAttribute('d', pathOf(FAR_EAR, W, open));
  rig.ff.setAttribute('d', pathOf(FAR_FRONT, W, open));
  rig.fh.setAttribute('d', pathOf(FAR_HIND, W, open));
  const R = pose.root || {};
  rig.g.setAttribute(
    'transform',
    `translate(${(R.x || 0) + 91.5} ${(R.y || 0) + 253.7}) rotate(${R.r || 0}) scale(${R.sx ?? 1} ${R.sy ?? 1}) translate(-91.5 -253.7)`,
  );
  if (rig.shadow) {
    const lift = clamp(-(R.y || 0) / 80);
    rig.shadow.setAttribute(
      'transform',
      `translate(${R.x || 0} 0) scale(${(1 - lift * 0.45) * Math.abs(R.sx ?? 1)} 1)`,
    );
    rig.shadow.style.transformOrigin = `${91.5 + (R.x || 0)}px 254px`;
    rig.shadow.style.opacity = 1 - lift * 0.6;
  }
  return W;
}
// Mouth position in stage space, for things that leave the mouth.
function mouthAt(W, pose, _rig) {
  const p = app(W.h, MOUTH_REST[0] + 0.8, MOUTH_REST[1] + 1),
    R = pose.root || {};
  const sx = R.sx ?? 1;
  return [
    (p[0] - 91.5) * sx + 91.5 + (R.x || 0),
    (p[1] - 253.7) * (R.sy ?? 1) + 253.7 + (R.y || 0),
  ];
}

// ---------- tiny keyframe helpers ----------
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
const win = (t, a, b) => t >= a && t < b; // inside a window
const bump = (t, a, b) =>
  win(t, a, b) ? Math.sin((Math.PI * (t - a)) / (b - a)) : 0;
const twitch = (t, at, amp = -14) => amp * bump(t, at, at + 0.32);
// One leg through a walk cycle, p in [0,1). Stance: the hoof stays planted and sweeps back at body speed.
// asin and the y term keep it on the ground, so it neither slips nor lifts. Swing: the joint folds as the hoof comes forward.
// Positive r moves the hoof back. Front knees fold the hoof backward (knee > 0), hind hocks fold it forward (knee < 0).
function step(p, len, reach, bias, knee, lift) {
  let dx,
    k = 0,
    up = 0;
  if (p < WALK.S) {
    dx = reach * (1 - (2 * p) / WALK.S);
  } else {
    const u = (p - WALK.S) / (1 - WALK.S);
    dx = reach * (2 * EASE.io(u) - 1);
    k = knee * Math.sin(Math.PI * u ** 0.7);
    up = lift * Math.sin(Math.PI * u);
  }
  const r = -Math.asin((dx + bias) / len) / D;
  return {
    r,
    k,
    y: len * (1 - Math.cos(r * D)) - 7 * Math.abs(Math.sin(r * D)) - up,
  }; // 7: half a hoof, so its tilted edge stays above the ground
}

// ---------- scene helpers ----------
const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag);
  for (const a in attrs) {
    n.setAttribute(a, attrs[a]);
  }
  parent?.append(n);
  return n;
}
const TUFT =
  'M0 0C-1-9-6-15-9-18C-3-15 0-11 1-6C2-14 3-20 2-26C6-19 6-11 5-4C7-10 11-14 15-15C10-10 9-5 9 0Z';
function tuft(parent, x, y, s = 1) {
  const g = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, parent);
  el('path', { d: TUFT, class: 'grass', 'data-name': 'grass tuft' }, g);
  return g;
}

function stage(svg, { vb, ground = true, shadow = true }) {
  svg.setAttribute('viewBox', vb.join(' '));
  const [x0, , w] = vb;
  if (ground) {
    el(
      'line',
      {
        x1: x0 + 12,
        x2: x0 + w - 12,
        y1: 255,
        y2: 255,
        class: 'ground',
        'data-name': 'ground',
      },
      svg,
    );
  }
  const back = el('g', {}, svg);
  const sh = shadow
    ? el(
        'ellipse',
        {
          cx: 91.5,
          cy: 254,
          rx: 80,
          ry: 5,
          class: 'shadow',
          'data-name': 'shadow',
        },
        svg,
      )
    : null;
  const g = el('g', {}, svg);
  const ff = el('path', { class: 'llama' }, g),
    fh = el('path', { class: 'llama' }, g),
    e2 = el('path', { class: 'llama' }, g),
    main = el('path', { class: 'llama' }, g);
  const front = el('g', {}, svg);
  return { svg, g, ff, fh, e2, main, back, front, shadow: sh, ground };
}

// ---------- clips ----------
const CLIPS = [];

// Stride, traced from reference footage: one cycle a second, each hoof down for 68% of it.
// A planted hoof sweeps 2·REACH during the stance, so the body moves at that speed.
const WALK = { P: 1, S: 0.68, REACH: 27, SPAN: 420, TURN: 1.8, RAMP: 0.5 };
WALK.v = (2 * WALK.REACH) / (WALK.S * WALK.P);
// Seconds it takes to walk `span`, ramps included.
const walkTime = (span) => span / WALK.v + WALK.RAMP;
WALK.D1 = walkTime(WALK.SPAN);
// Distance walked after u seconds of a walk that lasts D1, with the same ramps as the stride at each end.
function walked(u, D1) {
  const { v, RAMP: R } = WALK,
    a = u / R,
    b = (D1 - u) / R;
  return (
    v *
    (u < R
      ? (R * a * a) / 2
      : u < D1 - R
        ? u - R / 2
        : D1 - R - (R * Math.max(0, b) * Math.max(0, b)) / 2)
  );
}

// The legs and body u seconds into a walk that lasts D1. Holds still outside it.
function stride(u, D1) {
  const { P, REACH, RAMP } = WALK,
    walking = u > 0 && u < D1,
    amp = walking ? clamp(u / RAMP) * clamp((D1 - u) / RAMP) : 0,
    c = u / P;
  const leg = (ph, len, bias, knee, lift) =>
    step(
      (((c + ph) % 1) + 1) % 1,
      len,
      REACH * amp,
      bias * amp,
      knee * amp,
      lift * amp,
    );
  const nh = leg(0, 89, 10, -30, 6),
    nf = leg(-0.14, 82, 0, 62, 7),
    fh = leg(0.5, 90, -12, -30, 6),
    ff = leg(0.36, 82, 0, 62, 7);
  const nod = amp * (0.5 + 0.5 * Math.cos(4 * Math.PI * (c - 0.2)));
  return {
    body: { y: -0.5 * amp * Math.cos(4 * Math.PI * c) },
    neck: { r: 3 * amp + 3.5 * nod },
    h: { r: 1.5 * nod },
    e: { r: 3 * amp * Math.sin(2 * Math.PI * c + 1) },
    t: { r: 14 + 4 * amp * Math.sin(2 * Math.PI * c) },
    fl: { r: nf.r, y: nf.y, px: 146, py: 172 },
    flk: { r: nf.k },
    ffl: { r: ff.r, y: ff.y, px: 146, py: 172 },
    fflk: { r: ff.k },
    hl: { r: nh.r, y: nh.y, px: 36, py: 165 },
    hlk: { r: nh.k },
    fhl: { r: fh.r, y: fh.y, px: 50, py: 165 },
    fhlk: { r: fh.k },
  };
}

// 1. Walk. From reference footage: the legs on one side move as a pair, hind first and front just after.
// Front knees fold tight on the swing, hind hocks lift the hoof, the head rocks forward a little as each front hoof lands.
// The turn stays flat: the llama slows to a stop, shuffles, flips round in one frame like a sprite, and walks back.
CLIPS.push({
  id: 'walk',
  n: '01',
  title: 'Walk',
  wide: true,
  ar: '3/1',
  text: 'Walks with paired steps and tight knee folds, its head rocking with each front step, then stops, turns and walks back.',
  vb: [-40, -30, 840, 290],
  get len() {
    return 2 * (WALK.D1 + WALK.TURN);
  },
  init(r) {
    if (r.ground) {
      for (let i = 0; i < 4; i++) {
        tuft(r.back, 40 + i * 210, 255, 0.8);
      }
    }
  }, // grass only where there is ground
  pose(t) {
    const { P, REACH, SPAN, D1, TURN, RAMP } = WALK,
      half = D1 + TURN;
    const back = t >= half,
      u = back ? t - half : t,
      walking = u < D1,
      dir = back ? -1 : 1;
    const dist = walked(Math.min(u, D1), D1),
      x = back ? SPAN - dist : dist;
    const f = walking ? 0 : (u - D1) / TURN;
    const amp = walking
      ? clamp(u / RAMP) * clamp((D1 - u) / RAMP)
      : 0.3 * Math.sin(Math.PI * f);
    const c = u / P,
      leg = (ph, len, bias, knee, lift) =>
        step(
          (((c + ph) % 1) + 1) % 1,
          len,
          REACH * amp,
          bias * amp,
          knee * (walking ? amp : 2 * amp),
          lift * amp,
        );
    // pairs: near hind, near front just after, then the far side half a cycle later
    const nh = leg(0, 89, 10, -30, 6),
      nf = leg(-0.14, 82, 0, 62, 7),
      fh = leg(0.5, 90, -12, -30, 6),
      ff = leg(0.36, 82, 0, 62, 7);
    // the head rocks forward as each front hoof lands (near front at c = .14, far front at c = .64), a beat late
    const nod = walking
      ? amp * (0.5 + 0.5 * Math.cos(4 * Math.PI * (c - 0.2)))
      : 0;
    // the turn: ears flick round first, then the whole llama flips in one frame at f = .5
    const sx = dir * (f < 0.5 ? 1 : -1),
      look = walking ? 0 : bump(f, 0.15, 0.5) - bump(f, 0.5, 0.85);
    return {
      root: { x, sx },
      body: { y: -0.5 * amp * Math.cos(4 * Math.PI * c) },
      neck: { r: 3 * amp + 3.5 * nod - 4 * look },
      h: { r: 1.5 * nod - 6 * look },
      e: { r: 3 * amp * Math.sin(2 * Math.PI * c + 1) - 30 * Math.abs(look) },
      t: { r: 14 + 4 * amp * Math.sin(2 * Math.PI * c) },
      fl: { r: nf.r, y: nf.y, px: 146, py: 172 },
      flk: { r: nf.k },
      ffl: { r: ff.r, y: ff.y, px: 146, py: 172 },
      fflk: { r: ff.k },
      hl: { r: nh.r, y: nh.y, px: 36, py: 165 },
      hlk: { r: nh.k },
      fhl: { r: fh.r, y: fh.y, px: 50, py: 165 },
      fhlk: { r: fh.k },
    };
  },
});

CLIPS.push({
  id: 'pronk',
  n: '06',
  title: 'Pronk',
  text: 'A happy stiff-legged bounce, with a squash on every landing.',
  vb: [-30, -80, 280, 340],
  len: 2.4,
  pose(t) {
    const u = t % 1.2,
      air = u > 0.3 && u < 0.9,
      f = (u - 0.3) / 0.6;
    const y = air ? -48 * Math.sin(Math.PI * f) : 0;
    const squash = u < 0.3 ? 0.5 - 0.5 * Math.cos((2 * Math.PI * u) / 0.3) : 0;
    const tuck = air ? Math.sin(Math.PI * f) : 0;
    return {
      root: {
        y,
        sx: 1 + squash * 0.05,
        sy: 1 - squash * 0.08 + tuck * 0.03,
        r: air ? -6 * Math.sin(Math.PI * f) : 0,
      },
      neck: { r: -6 * tuck + 4 * squash },
      h: { r: -8 * tuck },
      e: { r: -20 * tuck },
      t: { r: 22 * tuck },
      fl: { r: -7 * tuck },
      ffl: { r: -3 * tuck },
      hl: { r: 7 * tuck },
      fhl: { r: 3 * tuck },
    };
  },
});
CLIPS.push({
  id: 'nap',
  n: '07',
  title: 'Nap',
  text: 'Folds its legs down, rests its chin and snoozes, then gets back up.',
  vb: [-30, -60, 300, 320],
  len: 10,
  init(r) {
    r.z = [0, 1, 2].map((_i) => {
      const n = el(
        'text',
        { class: 'fx', opacity: 0, 'data-name': 'z' },
        r.front,
      );
      n.textContent = 'z';
      return n;
    });
  },
  pose(t, r) {
    const down = k(t, [
      [0.4, 0],
      [1.8, 1],
      [8, 1],
      [9.4, 0, 'back'],
      [10, 0],
    ]);
    const sleep = win(t, 2, 8) ? Math.sin(t * 2.2) : 0;
    const legs = { sy: 1 - 0.88 * down, oy: 254 };
    r.z.forEach((z, i) => {
      const u = (((t - 2 - i * 0.9) % 2.7) + 2.7) % 2.7,
        on = win(t, 2.2 + i * 0.9, 8);
      z.setAttribute(
        'opacity',
        on ? clamp(Math.sin((Math.PI * u) / 2.7) * 1.4) : 0,
      );
      z.setAttribute('x', 190 + u * 14 + i * 4);
      z.setAttribute('y', 60 - u * 26);
      z.setAttribute('font-size', 18 + u * 7);
    });
    return {
      body: { y: 56 * down, sy: 1 + 0.02 * sleep, oy: 250 },
      neck: { r: 6 * down },
      n2: { r: -6 * down },
      h: { r: 30 * down + 3 * sleep },
      e: { r: -22 * down },
      t: { r: -6 * down + twitch(t, 5, 10) },
      fl: legs,
      hl: legs,
      ffl: legs,
      fhl: legs,
    };
  },
});
CLIPS.push({
  id: 'wave',
  n: '09',
  title: 'Hoof wave',
  text: 'Shifts its weight back, lifts a front hoof and waves hello.',
  vb: [-30, -60, 300, 320],
  len: 4,
  pose(t) {
    const up = k(t, [
      [0.2, 0],
      [0.8, 1],
      [3.2, 1],
      [3.8, 0],
    ]);
    const wave = win(t, 0.8, 3.2) ? Math.sin(2 * Math.PI * 2 * (t - 0.8)) : 0;
    return {
      body: { r: -4 * up },
      neck: { r: -5 * up },
      h: { r: -6 * up + 4 * wave * up },
      e: { r: 6 * wave * up },
      t: { r: 8 * wave * up },
      fl: { r: -(48 + 12 * wave) * up, px: 148, py: 168 },
      hl: { r: 3 * up },
      fhl: { r: 3 * up },
    };
  },
});

// 10. Dance, traced from reference footage of an alpaca stepping on the spot: the front feet take turns with a high knee,
// the hind feet shift now and then, and one ear flops back and comes up again. At the end both ears flop to the beat.
const BEAT = 0.62;
// The two front legs are the same shape in the same place, so planted side by side they read as one leg.
// These angles stand them apart, near hoof back and far hoof forward, and `planted` keeps both on the ground.
const APART = { near: 11, far: -19 };
const planted = (r) =>
  82 * (1 - Math.cos(r * D)) - 7 * Math.abs(Math.sin(r * D));
// A front leg that stands at angle `at` and lifts into a high step, up 0..1.
const frontLeg = (at, up) => ({
  r: at + (-58 - at) * up,
  y: planted(at) * (1 - up) - 12 * up,
  px: 146,
  py: 172,
});
CLIPS.push({
  id: 'dance',
  n: '10',
  title: 'Dance',
  text: 'Steps on the spot with high knees and a sway, flops one ear back, then flops both ears to the beat.',
  vb: [-30, -60, 300, 320],
  len: 12 * BEAT,
  pose(t) {
    const b = t / BEAT,
      n = Math.floor(b),
      u = b - n,
      q = Math.sin(Math.PI * clamp(u / 0.8));
    const nf = n % 2 === 0 ? q : 0,
      ff = n % 2 === 1 ? q : 0,
      nh = n === 3 || n === 7 ? 0.7 * q : 0,
      fh = n === 1 || n === 5 ? 0.7 * q : 0;
    const sway = Math.sin(Math.PI * b),
      nod = Math.cos(2 * Math.PI * b);
    const flop = k(b, [
      [2.7, 0],
      [3.1, -72],
      [3.9, -72],
      [4.2, 0],
      [5.6, 0],
      [5.9, -92],
      [6.4, -92],
      [6.7, 0],
    ]);
    const both = win(b, 8, 11.5) ? Math.max(0, Math.sin(Math.PI * b)) : 0,
      both2 = win(b, 8, 11.5) ? Math.max(0, -Math.sin(Math.PI * b)) : 0;
    return {
      body: {
        r: 1.5 * sway,
        x: 4.5 * sway,
        y: 2 * Math.abs(Math.sin(Math.PI * b)),
      },
      neck: { r: 2.4 * nod + 5 * sway },
      n2: { r: -1.6 * nod },
      h: { r: -4 * nod - 3 * sway },
      e: { r: flop - 70 * both, px: 158, py: 18 },
      e2: { r: -70 * both2, px: 158, py: 18 },
      t: { r: 9 + 11 * sway },
      fl: frontLeg(APART.near, nf),
      flk: { r: 66 * nf },
      ffl: frontLeg(APART.far, ff),
      fflk: { r: 66 * ff },
      hl: { r: 5 * nh, y: -2 * nh, px: 36, py: 165 },
      hlk: { r: -38 * nh },
      fhl: { r: 5 * fh, y: -2 * fh, px: 50, py: 165 },
      fhlk: { r: -38 * fh },
    };
  },
});

export const TinaLlama = {
  CLIPS,
  stage,
  render,
  mouthAt,
  worlds,
  el,
  NS,
  clamp,
  APART,
  frontLeg,
  stride,
  walked,
  walkTime,
};
