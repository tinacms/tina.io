// Germany: bites a pretzel hanging from a market stand, next to a very large beer.
import { TinaLlama } from '../rig';
import {
  add,
  attach,
  box,
  bump,
  chewing,
  crumbs,
  DRAW,
  GROUND,
  INK,
  k,
  lean,
  line,
  make,
  mod,
  mouthAt,
  oval,
  place,
  RAD,
  STANDING,
  scene,
  shape,
  sync,
  uniqueId,
  worlds,
} from './shared';

const { el } = TinaLlama;

DRAW.stein = (g) => {
  // a one-litre glass mug, origin at the middle of its base
  line(g, 'M22-46C42-48 42-14 22-15', INK.snow, 7, 'handle');
  shape(
    g,
    'M-24-60L24-60L22-3C22-1 20 0 18 0L-18 0C-20 0-22-1-22-3Z',
    INK.snow,
    'glass',
  );
  shape(g, 'M-20-56L20-56L18-6L-18-6Z', '#f6a821', 'beer');
  for (const x of [-9.5, 0, 9.5]) {
    box(g, x - 2.2, -48, 4.4, 36, 2.2, '#ffcf66', 'dimple in the glass');
  }
  g.bubbles = [0, 1, 2, 3].map(() =>
    oval(g, 0, 0, 1.8, 1.8, INK.cream, 'bubble'),
  );
  shape(
    g,
    'M-27-57C-32-66-25-73-18-70C-15-79-3-80 1-73C6-80 18-78 19-70C27-72 32-63 27-57C25-53 20-54 19-56L-13-56L-14-43C-14-39-20-39-20-43L-20-55C-23-53-26-54-27-57Z',
    INK.white,
    'foam',
  );
};
DRAW.marketStand = (g, height) => {
  // a peg for the pretzel on a pole, ground at 0,0
  box(g, -3.5, -height, 7, height, 3.5, INK.wood, 'pole');
  box(g, -24, -height - 3, 28, 6, 3, INK.wood, 'peg');
  box(g, -17, -5, 34, 7, 3.5, INK.woodDark, 'foot');
};

const PRETZEL = { lean: 1.08, open: 28, hang: 18, reach: 27, size: 1.3 };
const BITE = 1.42;

scene({
  id: 'pretzel',
  title: 'Pretzel and beer',
  text: 'Eyes a pretzel on a stand, leans in and bites a piece off. It swings while she chews. A litre of beer stands beside her.',
  len: 7,
  still: 1.6,
  init(r) {
    const pose = add(lean(PRETZEL.lean), { j: { r: PRETZEL.open } });
    const m = mouthAt(worlds(pose), pose);
    const cx = m[0] + PRETZEL.reach - 8;
    const cy = m[1] + 5;
    r.peg = [cx, cy - PRETZEL.hang];
    place(make(r.back, 'marketStand', GROUND - r.peg[1] - 1), cx + 22, GROUND);
    r.stein = make(r.front, 'stein');
    place(r.stein, 213, GROUND, 0, 0.92);
    r.pretzel = make(r.back, 'pretzel');
    const id = uniqueId('pretzel');
    const mask = el(
      'mask',
      {
        id,
        maskUnits: 'userSpaceOnUse',
        x: -60,
        y: -60,
        width: 120,
        height: 120,
      },
      el('defs', {}, r.svg),
    );
    el('rect', { x: -60, y: -60, width: 120, height: 120, fill: '#fff' }, mask);
    r.bites = [
      [-17, -6],
      [-12, -15],
      [-20, 4],
    ].map(([x, y]) => el('circle', { cx: x, cy: y, r: 0, fill: '#000' }, mask));
    const knot = el('g', { mask: `url(#${id})` });
    knot.append(...r.pretzel.childNodes);
    r.pretzel.append(knot);
    r.bit = attach(r, 'crumb', 'j', {
      at: [180, 38],
      args: ['pretzel'],
      s: 1.6,
      layer: 'mid',
    });
    r.crumbs = [0, 1, 2, 3, 4].map(() => make(r.front, 'crumb', 'crumbTan'));
    r.bitePos = [m[0] - 4, m[1] + 2];
  },
  pose(t, r) {
    const lv = k(t, [
      [0.6, 0],
      [1.2, PRETZEL.lean, 'out'],
      [BITE + 0.12, PRETZEL.lean],
      [2.1, 0, 'out'],
    ]);
    const jaw = k(t, [
      [0.7, 0],
      [1.1, PRETZEL.open],
      [1.3, PRETZEL.open],
      [BITE, 3, 'in'],
      [2.1, 3],
      [2.3, 0],
    ]);
    const chew = chewing(t, 2.3, 4.6);
    const tug = k(t, [
      [BITE, 0],
      [BITE + 0.14, -6, 'out'],
      [1.8, 0],
    ]);
    const look = -6 * bump(t, 0, 0.6);
    const nod = bump(t, 4.9, 6);
    const p = add(STANDING, lean(lv), {
      neck: { r: tug + look - 4 * nod },
      h: { r: chew.nod + look - 9 * nod },
      j: { r: jaw + chew.r, x: chew.x },
      mouth: chew.r ? chew.mouth : undefined,
      e: { r: -18 * bump(t, BITE, BITE + 0.32) - 14 * bump(t, 4.7, 5) },
      t: { r: 16 * bump(t, 2.6, 2.9) + 12 * bump(t, 3.1, 3.4) },
    });
    // It hangs from the peg and swings after the tug.
    const swing =
      t < BITE
        ? 0
        : 16 * Math.exp(-(t - BITE) * 2.6) * Math.sin((t - BITE) * 9);
    place(
      r.pretzel,
      r.peg[0] - PRETZEL.hang * Math.sin(swing * RAD),
      r.peg[1] + PRETZEL.hang * Math.cos(swing * RAD),
      swing,
      PRETZEL.size,
    );
    const bitten = k(t, [
      [BITE - 0.01, 0],
      [BITE + 0.03, 1, 'out'],
      [6.1, 1],
      [6.8, 0, 'back'],
    ]);
    r.bites.forEach((c, i) => {
      c.setAttribute('r', Math.max(0, (i ? 6 : 10) * bitten));
    });
    r.bit.opacity = t >= BITE && t < 4.2 ? 1 : 0;
    r.bit.s =
      1.6 *
      k(t, [
        [2.3, 1],
        [4.2, 0.2],
      ]);
    crumbs(r.crumbs, r.bitePos, t - BITE, 16, 2);
    r.stein.bubbles.forEach((bubble, i) => {
      const u = mod((t * 2) / 7 + i * 0.27, 1);
      bubble.setAttribute('cx', [-13, 5, -4, 13][i] + Math.sin(u * 9 + i));
      bubble.setAttribute('cy', -9 - 44 * u);
    });
    sync(r, p);
    return p;
  },
});
