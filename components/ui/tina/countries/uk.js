// United Kingdom: in a trench coat and a checked scarf, she sips her tea. The cup stays on its saucer.
import {
  add,
  attach,
  bodice,
  bump,
  chewing,
  DRAW,
  el,
  INK,
  k,
  lean,
  line,
  make,
  mod,
  mouthAt,
  oval,
  place,
  STANDING,
  scene,
  shape,
  sync,
  table,
  turnOf,
  uniqueId,
  worlds,
} from './shared';

DRAW.trenchCoat = (g) => {
  shape(g, bodice(9), INK.camel, 'trench coat');
  const seam = '#b58d58';
  shape(
    g,
    'M33 157C62 161 104 160 133 156L133 166C104 170 62 171 33 167Z',
    seam,
    'belt',
  );
  line(g, 'M87 124C85 146 85 172 88 199', seam, 2, 'coat opening');
  for (const [x, y] of [
    [76, 137],
    [98, 135],
    [76, 150],
    [98, 149],
    [77, 180],
    [99, 180],
  ]) {
    oval(g, x, y, 2.7, 2.7, INK.dark, 'button');
  }
  line(g, 'M80 157L94 157L94 169L80 169Z', INK.dark, 2.6, 'buckle');
  shape(
    g,
    'M116 108C125 124 131 140 132 154L118 142C112 130 108 121 105 116Z',
    '#c89e66',
    'collar',
  );
};

/** A camel check, as a pattern the scarf is cut from. */
function check(svg) {
  const id = uniqueId('check');
  const p = el(
    'pattern',
    { id, width: 13, height: 13, patternUnits: 'userSpaceOnUse' },
    el('defs', {}, svg),
  );
  el('rect', { width: 13, height: 13, fill: '#f0dcb8' }, p);
  for (const [colour, at, w] of [
    [INK.dark, 2, 2.6],
    [INK.red, 8.4, 1.4],
  ]) {
    el(
      'rect',
      { x: at, y: 0, width: w, height: 13, fill: colour, opacity: 0.85 },
      p,
    );
    el(
      'rect',
      { x: 0, y: at, width: 13, height: w, fill: colour, opacity: 0.85 },
      p,
    );
  }
  return `url(#${id})`;
}
DRAW.neckScarf = (g, cloth, edge) => {
  // two turns round her neck, origin at the middle of the neck
  shape(
    g,
    'M-20-9C-8-1 8-2 19-9C23-5 23 3 21 7C8 15-10 15-22 7C-24 2-23-5-20-9Z',
    cloth,
    'scarf',
  );
  shape(
    g,
    'M-24 4C-10 13 9 13 21 4C25 8 25 16 23 20C9 28-13 28-27 19C-28 14-27 8-24 4Z',
    cloth,
    'scarf second turn',
  );
  line(g, 'M-23 5C-9 14 9 14 21 5', edge, 1.6, 'scarf fold');
};
DRAW.scarfEnd = (g, cloth, edge) => {
  // hangs from 0,0
  shape(g, 'M-8-3L8-3L10 45L-9 45Z', cloth, 'scarf end');
  for (let i = 0; i < 5; i++) {
    line(g, `M${-7 + i * 4} 46L${-7.4 + i * 4.1} 52`, edge, 1.8, 'fringe');
  }
};
DRAW.cupInside = (g) => {
  oval(g, 0, 0, 27, 6, INK.shade, 'far rim');
  oval(g, 0, 1, 23.5, 4.4, '#b5651d', 'tea');
};
DRAW.cupFront = (g) => {
  // origin at the middle of the rim; she drinks from behind this wall
  line(g, 'M24 5C42 2 41 24 19 22', INK.white, 5, 'handle');
  shape(
    g,
    'M-27 0C-22 7 22 7 27 0C27 20 15 32 0 32C-15 32-27 20-27 0Z',
    INK.white,
    'teacup',
  );
  shape(
    g,
    'M-25.8 9C-18 15 18 15 25.8 9L24.6 14.5C16 20-16 20-24.6 14.5Z',
    INK.blue,
    'teacup band',
  );
};
DRAW.teapot = (g) => {
  // origin at the base
  line(g, 'M20-34C40-38 40-8 19-11', INK.white, 5.5, 'teapot handle');
  shape(
    g,
    'M-19-24C-30-24-29-39-40-41L-36-46C-25-44-24-34-17-34Z',
    INK.white,
    'spout',
  );
  shape(
    g,
    'M-22-22C-22-38-12-44 0-44C12-44 22-38 22-22C22-8 14 0 0 0C-14 0-22-8-22-22Z',
    INK.white,
    'teapot',
  );
  shape(
    g,
    'M-21.6-26C-10-21 10-21 21.6-26L22-19C10-14-10-14-22-19Z',
    INK.blue,
    'teapot band',
  );
  oval(g, 0, -44, 12, 3.4, INK.blue, 'lid');
  oval(g, 0, -49, 3.6, 3.6, INK.blue, 'lid knob');
};

const SIP = 0.98;
const SIPS = [
  [1.1, 3.1],
  [4.7, 6.3],
];

scene({
  id: 'teacup',
  title: 'Tea in a trench coat',
  text: 'In a trench coat and a checked scarf, she dips her lips into a cup of tea, sips, sighs, and goes back for more.',
  len: 8,
  still: 2,
  init(r) {
    const pose = lean(SIP);
    const [x, y] = mouthAt(worlds(pose), pose);
    const rim = [x + 3, y - 5];
    const top = rim[1] + 34;
    table(r.back, x + 38, top, 138);
    oval(r.back, rim[0], top - 1, 33, 4.4, INK.snow, 'saucer');
    place(make(r.back, 'teapot'), x + 82, top);
    place(make(r.back, 'cupInside'), ...rim);
    place(make(r.front, 'cupFront'), ...rim);
    r.rim = rim;
    r.steam = [0, 1, 2].map(() => make(r.back, 'steam'));
    attach(r, 'trenchCoat', 'body');
    const cloth = check(r.svg);
    r.end = attach(r, 'scarfEnd', 'neck', {
      at: [141, 106],
      args: [cloth, INK.dark],
    });
    attach(r, 'neckScarf', 'neck', {
      at: [147, 88],
      args: [cloth, INK.dark],
      r: 6,
    });
  },
  pose(t, r) {
    const down = Math.max(
      ...SIPS.map(([a, b]) =>
        k(t, [
          [a - 0.85, 0],
          [a, 1],
          [b, 1],
          [b + 0.8, 0],
        ]),
      ),
    );
    const sipping = SIPS.map(([a, b]) =>
      chewing(t, a + 0.1, b - 0.1, 1.7, 5),
    ).reduce((all, one) => ({ r: all.r + one.r, nod: all.nod + one.nod }));
    const sigh = bump(t, 3.7, 4.4) + bump(t, 6.9, 7.7);
    const p = add(STANDING, lean(SIP * down), {
      body: { sy: 1 + 0.02 * sigh, oy: 250 },
      neck: { r: -4 * sigh },
      h: { r: sipping.nod * 0.5 - 6 * sigh },
      j: { r: sipping.r + 6 * sigh },
      e: { r: -20 * sigh - 12 * bump(t, 1.9, 2.2) },
      t: { r: 10 * Math.sin((2 * Math.PI * t) / 2) },
    });
    // The loose end hangs straight down however she leans.
    r.end.r = -turnOf(worlds(p), 'neck') + 5 * Math.sin((2 * Math.PI * t) / 4);
    r.steam.forEach((s, i) => {
      const u = mod((t * 4) / 8 + i / 3, 1);
      place(
        s,
        r.rim[0] + 2 + i * 9,
        r.rim[1] - 6 - 26 * u,
        0,
        0.8,
        0.8,
        Math.sin(Math.PI * u) * 0.85,
      );
    });
    sync(r, p);
    return p;
  },
});
