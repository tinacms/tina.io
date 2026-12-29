// biome-ignore-all lint/suspicious/useIterableCallbackReturn: the kit's compact style, kept so it can be compared with its source
// biome-ignore-all lint/suspicious/noAssignInExpressions: as above
// The football clip. Ported from tina-kit.
import { TinaProps } from './props';
import { TinaLlama } from './rig';

const L = TinaLlama,
  T = TinaProps;
const { el, mouthAt, worlds } = L;
const { C, DRAW, make, place, k } = T;
const D = Math.PI / 180;

// ---------- palette and helpers (colours are CSS variables so the page can retheme them in dark mode) ----------
const TONE = {
  ball: '#ffffff',
  ballShade: '#c9d6e6',
};
const fill = (c) => `fill:var(--tp-${c},${C[c] || TONE[c]})`;
const P = (parent, d, style, name) =>
  el('path', { d, style, 'data-name': name }, parent);
const wrap = (t, len) => ((t % len) + len) % len;
const reg = (c) => {
  T.CLIPS.push(c);
  L.CLIPS.push(c);
};
// football: centre at 0,0, radius 15
DRAW.football = (g) => {
  el(
    'circle',
    {
      cx: 0,
      cy: 0,
      r: 15,
      style: `${fill('ball')};stroke:var(--tp-steel,#c9d6e6);stroke-width:1.6`,
      'data-name': 'football',
    },
    g,
  );
  P(
    g,
    'M9-11.5A15 15 0 0 1 11 9A12.5 12.5 0 0 0 9-11.5Z',
    fill('ballShade'),
    'football shade',
  );
  const pent = (cx, cy, r, rot) => {
    let d = '';
    for (let i = 0; i < 5; i++) {
      const a = (rot + i * 72 - 90) * D;
      d += `${(i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    }
    return `${d}Z`;
  };
  P(g, pent(0, 0, 5.6, 0), fill('navy'), 'football patch');
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * D;
    P(
      g,
      pent(10.2 * Math.cos(a), 10.2 * Math.sin(a), 3, i * 72 + 36),
      fill('navy'),
      'football patch',
    );
  }
};
// =====================================================================================================
// 2. KEEPIE-UPPIE: Brazil. One football, a higher arc than the juggle. Nose, nose, then it sails back over her
// and a hind hoof flicks it up again and over her head to the nose. 4 s, three touches a loop.
// =====================================================================================================
const KP = { P: 0.8, c0: 0.1, len: 3.2, H: [66, 66, 66, 100], bs: 1.3, R: 15 };
// one touch every KP.P seconds: the head dips back, the knees bend, then she pops up and heads the ball.
function keepieCore(t) {
  const Tt = wrap(t, KP.len),
    pp = wrap(Tt - KP.c0, KP.P) / KP.P; // pp 0 is the touch
  const nIdx = Math.floor(wrap(Tt - KP.c0, KP.len) / KP.P);
  const big = KP.H[nIdx] > 70 ? 1 : 0;
  const hit = k(pp, [
    [0, 1],
    [0.14, 0.25, 'out'],
    [0.4, 0],
    [1, 0],
  ]); // the nudge, 1 at the touch
  const load = k(pp, [
    [0.62, 0],
    [0.92, 1],
    [1, 1],
  ]); // crouch and tuck the chin before it
  const up = k(pp, [
    [0, -30],
    [0.16, -22, 'out'],
    [0.5, -16],
    [0.8, -24],
    [1, -30],
  ]); // muzzle points up and looks at the ball
  const pop = Math.max(0, hit - 0.1) * (1 + 0.5 * big);
  const p = {
    root: { y: -5 * pop - 3 * big * pop },
    body: { y: 2.4 * load, r: -1.4 * hit + 1.2 * load },
    neck: { r: up * 0.35 - 7 * hit },
    n2: { r: up * 0.15 - 3 * hit },
    h: { r: up * 0.8 - 16 * hit, px: 152, py: 32 },
    j: { r: 2 },
    fl: { r: -10 * pop, px: 146, py: 172 },
    ffl: { r: -6 * pop, px: 146, py: 172 },
    e: { r: -14 * hit - 5 * Math.sin((2 * Math.PI * Tt) / KP.P) },
    t: { r: 14 + 10 * pop + 8 * Math.sin(((2 * Math.PI * Tt) / KP.P) * 2) },
    hl: { r: -2 * pop, y: -3 * pop, px: 36, py: 165 },
  };
  return { p, Tt, pp, nIdx };
}
reg({
  id: 'keepie',
  n: 'CB2',
  title: 'Keepie-uppie',
  insight: 'Brazil',
  label: 'Brazil',
  text: 'Keeps a football up with her nose. Dip, pop, and the ball bounces off the nose in time, three low ones and one big one, then round again.',
  vb: [-70, -140, 400, 400],
  len: KP.len,
  still: 0.1,
  shot: 0.1,
  shotTimes: [0.1, 0.3, 0.52, 0.9, 2.5, 2.9],
  init(r) {
    r.ball = make(r.front, 'football');
    r.ballRot = el('g', {}, r.ball);
    while (r.ball.firstChild !== r.ballRot) {
      r.ballRot.append(r.ball.firstChild);
    }
    // where the ball sits on the nose at the touch: the same pose every touch, so the ball always meets it in the same spot
    const q = keepieCore(KP.c0),
      m = mouthAt(worlds(q.p), q.p);
    r.rest = [m[0] - 6, m[1] - KP.R * KP.bs + 4];
  },
  pose(t, r) {
    const { p, Tt, pp, nIdx } = keepieCore(t);
    // flight: a parabola from the nose and back to the nose; the head follows the ball up, so the touch lands on it
    const u = pp,
      h = KP.H[nIdx],
      H = 4 * h * u * (1 - u);
    const hit = k(pp, [
      [0, 1],
      [0.14, 0.25, 'out'],
      [0.4, 0],
      [1, 0],
    ]);
    // the ball rides the nose for the first moments of the touch, squashed, then leaves
    const sq =
      1 - 0.22 * Math.max(0, hit - 0.3) - 0.12 * Math.max(0, (pp - 0.9) / 0.1);
    const x = r.rest[0] + 3 * Math.sin(Math.PI * u * 2),
      y = r.rest[1] + 12 * Math.max(0, hit - 0.2) - H * 1;
    place(
      r.ball,
      x,
      y + (1 - sq) * KP.R * KP.bs,
      0,
      KP.bs / Math.sqrt(sq),
      KP.bs * sq,
    );
    r.ballRot.setAttribute(
      'transform',
      `rotate(${(((Tt * 540) / KP.P) * 0.5).toFixed(1)})`,
    );
    return p;
  },
});
