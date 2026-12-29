// biome-ignore-all lint/suspicious/useIterableCallbackReturn: the kit's compact style, kept so it can be compared with its source
// biome-ignore-all lint/suspicious/noAssignInExpressions: as above
// Country clips: pancakes (US), cricket (India), kangaroo (Australia), churros (Spain). Ported from tina-kit.
import { TinaProps } from './props';
import { TinaLlama } from './rig';

const L = TinaLlama,
  TP = TinaProps;
const { el, worlds, clamp } = L;
const {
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
  hop,
  text,
  crumbs,
} = TP;
const D = Math.PI / 180;
const CC = {
  ...C,
  koala: '#8e9bb0',
  koalaDark: '#5f6b82',
  koalaLight: '#dde3ee',
  pouch: '#ffe9c9',
  pouchRim: '#b5360f',
  leaf: '#3d9d6c',
  leafDark: '#2a8057',
  batWood: '#e9c58a',
  ball: '#d92d20',
  syrup: '#a9501a',
  pan: '#e6a44a',
  panTop: '#f2bd68',
  plate: '#f4f8fd',
  churro: '#e0a43e',
  cup: '#ffffff',
  trunk: '#8a5a2b',
};
const fill = (c) => `fill:var(--tp-${c},${CC[c]})`;
// a fill with a thin tan edge, so dark chocolate still shows against the dark theme
const edged = (c, e, w = 1.3) =>
  `fill:var(--tp-${c},${CC[c]});stroke:var(--tp-${e},${CC[e]});stroke-width:${w};stroke-linejoin:round`;
const stroke = (c, w) =>
  `fill:none;stroke:var(--tp-${c},${CC[c]});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round`;
const P = (parent, d, style, name) =>
  el('path', { d, style, 'data-name': name || 'prop' }, parent);
const R = (parent, x, y, w, h, rx, c, name) =>
  el(
    'rect',
    {
      x,
      y,
      width: w,
      height: h,
      rx,
      style: fill(c),
      'data-name': name || 'prop',
    },
    parent,
  );
const E = (parent, cx, cy, rx, ry, c, name) =>
  el(
    'ellipse',
    { cx, cy, rx, ry, style: fill(c), 'data-name': name || 'prop' },
    parent,
  );
const O = (parent, cx, cy, r, c, name) =>
  el(
    'circle',
    { cx, cy, r, style: fill(c), 'data-name': name || 'prop' },
    parent,
  );
const easeOut = (u) => 1 - (1 - u) * (1 - u),
  easeIn = (u) => u * u;
const easeBack = (u) => {
  const s = 1.9;
  return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2;
};
const lerp = (a, b, u) => a + (b - a) * u;
const rot = (x, y, deg) => {
  const c = Math.cos(deg * D),
    s = Math.sin(deg * D);
  return [x * c - y * s, x * s + y * c];
};

// A mask that bites circles out of a prop; returns the circles, whose r you grow (prop coordinates).
let maskN = 0;
function biteMask(r, g, bites) {
  const id = `ca-bite-${++maskN}`,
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
const clip = (c) => {
  c.reducedMotionStill = c.still;
  c.loop = c.len;
  L.CLIPS.push(c);
  TP.CLIPS.push(c);
};

// ---------- props ----------
Object.assign(DRAW, {
  // pancake: origin at the bottom centre of the pancake, 44 wide and 8 tall. syrup = true adds a cap and two drips.
  pancake(g, syrup) {
    P(
      g,
      'M-22-8V-4C-22-1-12 0 0 0C12 0 22-1 22-4V-8Z',
      fill('pan'),
      'pancake side',
    );
    E(g, 0, -8, 22, 4.6, 'panTop', 'pancake top');
    E(g, 1, -8.4, 13, 2.4, 'pan', 'pancake brown');
    if (syrup) {
      E(g, 0, -8.6, 12, 2.6, 'syrup', 'syrup cap');
      R(g, -10, -9, 3.2, 8, 1.6, 'syrup', 'syrup drip');
      R(g, 8, -9, 3.2, 10, 1.6, 'syrup', 'syrup drip');
    }
  },
  plate(g) {
    // origin at the table top
    E(g, 0, -2.5, 32, 5, 'plate', 'plate');
    E(g, 0, -3.2, 21, 2.8, 'steel', 'plate well');
  },
  // syrup poured over the top pancake: origin at the middle of the top face; g.drips are three groups to scale in y
  syrupCap(g) {
    E(g, 0, 0, 17, 3.6, 'syrup', 'syrup cap');
    g.drips = [
      [-14, 7],
      [-3, 10],
      [11, 6],
    ].map(([x, h]) => {
      const d = el('g', { transform: `translate(${x} 0) scale(1 0)` }, g);
      R(d, -1.7, 0, 3.4, h, 1.7, 'syrup', 'syrup drip');
      return d;
    });
  },
  syrupBottle(g) {
    // a squeeze bottle, origin at the base centre, nozzle tip at (0,-52); tip down it pours
    R(g, -10, -32, 20, 32, 6, 'syrup', 'bottle body');
    R(g, -10, -22, 20, 10, 0, 'white', 'bottle label');
    O(g, 0, -17, 2.6, 'syrup', 'bottle label dot');
    P(
      g,
      'M-10-28C-10-37-4-38-4-42L4-42C4-38 10-37 10-28Z',
      fill('syrup'),
      'bottle shoulder',
    );
    R(g, -4.5, -47, 9, 7, 2, 'yellow', 'bottle cap');
    P(g, 'M-2.4-46L0-53L2.4-46Z', fill('yellow'), 'bottle nozzle');
  },
  // cricket
  bat(g) {
    // gripped at 0,0; handle runs to x 26, blade to x 84
    R(g, -2, -2.6, 30, 5.2, 2.6, 'navy', 'bat handle');
    R(g, 26, -8.5, 58, 17, 5, 'batWood', 'bat blade');
    R(g, 30, -1, 50, 2, 1, 'crust', 'bat spine');
  },
  cricketBall(g) {
    O(g, 0, 0, 8, 'ball', 'cricket ball');
    P(
      g,
      'M-6-4.5C-2-2 2-2 6-4.5M-6 4.5C-2 2 2 2 6 4.5',
      stroke('white', 1.5),
      'ball seam',
    );
  },
  stumps(g) {
    // three stumps and two bails, ground at 0,0
    for (const x of [-8, -1.5, 5]) {
      R(g, x, -56, 3.4, 56, 1.7, 'bread', 'stump');
    }
    R(g, -8, -59, 8, 2.6, 1.3, 'paper', 'bail');
    R(g, -0.5, -59, 8, 2.6, 1.3, 'paper', 'bail');
  },
  impact(g) {
    // a flash where bat meets ball: a yellow eight-point star with a white core
    let d = '';
    for (let i = 0; i < 16; i++) {
      const a = i * 22.5 * D,
        rr = i % 2 ? 10 : 24;
      d += `${(i ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`;
    }
    P(g, `${d}Z`, fill('yellow'), 'impact flash');
    O(g, 0, 0, 7, 'white', 'impact core');
  },
  sixBurst(g) {
    // a starburst sign; the word is drawn by the clip
    let d = '';
    for (let i = 0; i < 24; i++) {
      const a = i * 15 * D,
        rr = i % 2 ? 29 : 40;
      d += `${(i ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`;
    }
    P(g, `${d}Z`, fill('yellow'), 'starburst');
    O(g, 0, 0, 27, 'orange', 'starburst centre');
  },
  // australia
  branch(g) {
    // absolute coordinates: a gum branch entering from the left at the top, with leaf bunches in g.leaves
    P(g, 'M-90-46C-20-62 70-80 190-64', stroke('trunk', 10), 'gum branch');
    P(g, 'M120-74C140-88 152-98 176-102', stroke('trunk', 4), 'gum twig');
    g.leaves = [
      [-30, -58, 70],
      [10, -65, 100],
      [40, -72, 60],
      [135, -73, 95],
      [165, -66, 70],
      [172, -101, -30],
      [70, -77, 110],
    ].map(([x, y, a]) => {
      const lf = el('g', {}, g);
      lf.dataset.x = x;
      lf.dataset.y = y;
      lf.dataset.a = a;
      P(lf, 'M0 0C5-9 20-13 34-8C22-2 10 3 0 0Z', fill('leaf'), 'gum leaf');
      P(lf, 'M2 0C12-5 22-7 31-8', stroke('leafDark', 1.4), 'leaf vein');
      return lf;
    });
  },
  koala(g) {
    // sitting, origin at the bottom centre; g.armL and g.armR are groups turned at the shoulders
    for (const x of [-8, 8]) {
      E(g, x, -1.5, 6, 3, 'koalaDark', 'koala foot');
    }
    E(g, 0, -13, 13, 14, 'koala', 'koala body');
    E(g, 0, -11, 8, 10, 'koalaLight', 'koala belly');
    O(g, -13, -35, 8.5, 'koala', 'koala ear');
    O(g, 13, -35, 8.5, 'koala', 'koala ear');
    O(g, -13, -35, 4.8, 'koalaLight', 'koala ear inner');
    O(g, 13, -35, 4.8, 'koalaLight', 'koala ear inner');
    E(g, 0, -29, 14.5, 12, 'koala', 'koala head');
    E(g, 0, -27.5, 4.6, 6, 'ink', 'koala nose');
    O(g, -7, -32, 1.9, 'ink', 'koala eye');
    O(g, 7, -32, 1.9, 'ink', 'koala eye');
    for (const [side, key] of [
      [-1, 'armL'],
      [1, 'armR'],
    ]) {
      const a = el('g', { transform: `translate(${side * 11.5} -21)` }, g);
      E(a, 0, 6, 3.9, 8, 'koala', 'koala arm');
      O(a, 0, 13, 3.3, 'koalaDark', 'koala paw');
      g[key] = a;
      g[key].side = side;
    }
  },
  // a cream pouch on her side, where the joey rides: the patch sits on her body, the lip is drawn over the joey's legs
  pouchBack(g) {
    el(
      'ellipse',
      {
        cx: 0,
        cy: 0,
        rx: 24,
        ry: 16,
        style: `${fill('pouch')};stroke:var(--tp-pouchRim,${CC.pouchRim});stroke-width:2`,
        'data-name': 'pouch patch',
      },
      g,
    );
  },
  pouchLip(g) {
    P(
      g,
      'M-23 1C-20 19 20 19 23 1C11 9-11 9-23 1Z',
      `${fill('pouch')};stroke:var(--tp-pouchRim,${CC.pouchRim});stroke-width:2;stroke-linejoin:round`,
      'pouch lip',
    );
  },
  puffDust(g) {
    O(g, 0, 0, 7, 'steel', 'dust puff');
  },
  // spain
  churro(g) {
    // origin where it leaves the lips; runs x -14 (in the mouth) to x 46. g.coat is a group scaled about the tip.
    R(g, -14, -4.8, 60, 9.6, 4.8, 'churro', 'churro');
    for (let i = 0; i < 7; i++) {
      P(
        g,
        `M${-6 + i * 8} 4L${-1 + i * 8}-4`,
        stroke('crust', 1.7),
        'churro ridge',
      );
    }
    for (const [x, y] of [
      [4, -2],
      [18, 1],
      [32, -1.5],
      [12, 2.5],
    ]) {
      el(
        'rect',
        {
          x,
          y,
          width: 1.8,
          height: 1.8,
          rx: 0.5,
          style: fill('white'),
          'data-name': 'sugar',
        },
        g,
      );
    }
    g.coat = el(
      'g',
      { transform: 'translate(46 0) scale(0 1) translate(-46 0)' },
      g,
    );
    P(
      g.coat,
      'M26-5.4L46-5.4C50-5.4 50 5.4 46 5.4L26 5.4C28 2 28-2 26-5.4Z',
      edged('choc', 'crust'),
      'chocolate coat',
    );
    for (const [x, y, h] of [
      [28, 3.6, 6],
      [38, -9.6, 5.6],
    ]) {
      el(
        'rect',
        {
          x,
          y,
          width: 3,
          height: h,
          rx: 1.5,
          style: edged('choc', 'crust', 1),
          'data-name': 'chocolate drip',
        },
        g.coat,
      );
    }
  },
  chocCup(g) {
    // origin at the bottom centre; the chocolate surface is at y -27, g.surf is a ring to grow on a dip
    P(
      g,
      'M-19-31L19-31C19-12 15 0 0 0C-15 0-19-12-19-31Z',
      fill('blue'),
      'chocolate cup',
    );
    R(g, -19, -22, 38, 4, 0, 'white', 'cup band');
    P(g, 'M18-26C30-27 30-8 16-8', stroke('blue', 3.4), 'cup handle');
    E(g, 0, -29.5, 17, 3.4, 'choc', 'chocolate');
    g.surf = el(
      'ellipse',
      {
        cx: 0,
        cy: -29.5,
        rx: 0,
        ry: 0,
        style: 'fill:none;stroke:var(--tp-bread,#e8a849);stroke-width:1.4',
        'data-name': 'chocolate ripple',
      },
      g,
    );
  },
  chocCupFront(g) {
    // the near wall of chocCup, drawn above the churro so a dipped tip sinks into the cup; same origin
    P(
      g,
      'M-19-26.5L19-26.5C19-12 15 0 0 0C-15 0-19-12-19-26.5Z',
      fill('blue'),
      'chocolate cup front',
    );
    R(g, -19, -22, 38, 4, 0, 'white', 'cup band');
  },
  chocDrop(g) {
    P(
      g,
      'M0-5C4 0 4 4 0 4C-4 4-4 0 0-5Z',
      edged('choc', 'crust', 1),
      'chocolate drop',
    );
  },
});

// ---------- 1. US: a stack of pancakes, one is bitten from the stack and flipped onto her head ----------
const PS = 1.3,
  PAN = {
    x: 262,
    plate: 133,
    dy: 7.6 * 1.3,
    drops: [0.5, 1.0, 1.5, 2.0],
    pour: [2.45, 3.15],
    grab: 3.95,
    rel: 4.75,
    land: 5.5,
  };
const panY = (i) => PAN.plate - 3 - i * PAN.dy;
const BOTTLE = { x: 300, y: 2, tilt: -146, s: 1.35 }; // the squeeze bottle's pivot (its base) and its pouring angle
function panBody(t) {
  const watch = k(t, [
    [0.25, 0],
    [0.6, 1],
    [2.4, 1],
    [2.9, 0],
  ]);
  const lv = k(t, [
    [3.0, 0],
    [3.6, 0.95, 'out'],
    [PAN.grab, 0.95],
    [4.35, 0.15],
    [4.9, 0],
  ]);
  const tossUp = k(t, [
    [4.3, 0],
    [PAN.rel, 1, 'out'],
    [5.15, 0.3],
    [5.6, 0],
  ]);
  // the jaw opens wide as the head comes in, holds, and snaps shut on the pancake's edge
  const jaw = k(t, [
    [3.2, 0],
    [3.55, 34],
    [PAN.grab - 0.08, 34],
    [PAN.grab, 2, 'in'],
    [PAN.rel - 0.1, 2],
    [PAN.rel + 0.08, 22],
    [5.0, 0],
  ]);
  const tail = k(t, [
    [PAN.land, 0],
    [PAN.land + 0.2, 1],
    [PAN.land + 0.4, 0],
  ]);
  const sway = win(t, 5.6, 6.2)
    ? Math.sin((t - 5.6) * 16) * Math.sin((Math.PI * (t - 5.6)) / 0.6)
    : 0;
  const hp = win(t, 5.8, 7.0) ? hop((t - 5.8) / 1.2) : {};
  return add(
    lean(lv),
    {
      neck: { r: -7 * watch - 16 * tossUp + 2 * sway },
      h: {
        r:
          -11 * watch -
          20 * tossUp +
          4 * bump(t, PAN.land, PAN.land + 0.35) +
          4 * sway,
      },
      j: { r: jaw },
      e: { r: -14 * watch + twitch2(t, PAN.land + 0.3, -16) - 8 * tossUp },
      t: { r: 20 * tail + twitch2(t, 2.3, 14) },
      body: { r: -1.2 * sway },
    },
    hp,
  );
}
function twitch2(t, at, amp) {
  return amp * bump(t, at, at + 0.32);
}
const BITE_AT = [
  [-23, -4],
  [-19, -1],
  [-22, -7],
]; // the scoop out of the pancake's near edge, where her teeth closed
clip({
  id: 'pancakes',
  n: 'J1',
  title: 'Pancake stack',
  insight: 'United States',
  label: 'Pancake stack',
  text: 'Four pancakes land one by one on a plate. A syrup bottle tips and drizzles. She opens wide, bites the top pancake off the stack, tosses it up and wears it like a hat.',
  vb: [-30, -70, 340, 330],
  len: 7,
  still: 5.9,
  shot: 3.9,
  shotTimes: [1.4, 2.8, 3.6, 3.97, 4.6, 5.9],
  init(r) {
    place(make(r.back, 'teaTable'), PAN.x, 255);
    place(make(r.back, 'plate'), PAN.x, PAN.plate);
    r.pans = [0, 1, 2, 3].map(() => make(r.back, 'pancake'));
    r.cap = make(r.back, 'syrupCap');
    r.bottle = make(r.front, 'syrupBottle');
    r.stream = el(
      'path',
      {
        d: 'M0 0L0 40',
        style: stroke('syrup', 3.6),
        'data-name': 'syrup stream',
      },
      r.front,
    );
    r.held = attach(r, 'pancake', 'j', { at: [181, 40], args: [true], s: PS });
    r.hat = attach(r, 'pancake', 'h', {
      at: [150, 25],
      args: [true],
      r: -14,
      s: PS,
    });
    r.fly = make(r.front, 'pancake', true);
    // each pancake that leaves the stack carries the bite she took
    for (const g of [r.held.g, r.hat.g, r.fly]) {
      biteMask(r, g, BITE_AT).forEach((c, i) =>
        c.setAttribute('r', i ? 5.5 : 8),
      );
    }
    r.crumbs = [0, 1, 2, 3, 4, 5].map(() => make(r.front, 'crumb', 'bread'));
  },
  pose(t, r) {
    const p = panBody(t),
      W0 = worlds(p);
    // the stack: each pancake drops in, squashes on landing; the top one leaves at the bite; the rest vanish near the end
    const fade = clamp((6.9 - t) / 0.5);
    r.pans.forEach((g, i) => {
      const ds = PAN.drops[i],
        u = (t - ds) / 0.3,
        ly = panY(i);
      let y = ly,
        sx = 1,
        sy = 1,
        on = t >= ds;
      if (u < 1) {
        y = lerp(-70, ly, easeIn(clamp(u)));
        sy = 1.12;
        sx = 0.94;
      } else {
        const q = clamp((t - ds - 0.3) / 0.35);
        sy = lerp(0.55, 1, easeBack(q));
        sx = lerp(1.14, 1, easeBack(q));
      }
      if (i === 3 && t >= PAN.grab) {
        on = false;
      }
      place(g, PAN.x, y, 0, sx * PS, sy * PS, on ? (i === 3 ? 1 : fade) : 0);
    });
    // syrup: a squeeze bottle swings in, tips nozzle down and squeezes a stream, the cap spreads and the drips run
    const [p0, p1] = PAN.pour,
      tilt = k(t, [
        [p0 - 0.4, 0],
        [p0, 1, 'out'],
        [p1, 1],
        [p1 + 0.3, 0],
      ]),
      enter = k(t, [
        [p0 - 0.6, 0],
        [p0 - 0.2, 1, 'out'],
        [p1 + 0.1, 1],
        [p1 + 0.45, 0, 'in'],
      ]);
    const squeeze = win(t, p0, p1) ? 0.5 + 0.5 * Math.sin((t - p0) * 16) : 0,
      bx = BOTTLE.x,
      by = lerp(-150, BOTTLE.y, enter),
      ba = BOTTLE.tilt * tilt;
    place(
      r.bottle,
      bx,
      by,
      ba,
      BOTTLE.s * (1 - 0.09 * squeeze),
      BOTTLE.s * (1 + 0.04 * squeeze),
      enter > 0.02 ? 1 : 0,
    );
    const tip = rot(0, -52 * BOTTLE.s, ba),
      tx = bx + tip[0],
      ty = by + tip[1],
      topY = panY(3) - 8 * PS;
    r.stream.setAttribute(
      'd',
      `M${tx.toFixed(1)} ${ty.toFixed(1)}L${(PAN.x + 4).toFixed(1)} ${Math.max(ty + 4, topY).toFixed(1)}`,
    );
    r.stream.style.opacity = win(t, p0 + 0.15, p1 - 0.05) ? 1 : 0;
    const capOn = t >= p0 + 0.35 && t < PAN.grab;
    place(
      r.cap,
      PAN.x,
      topY + 0.3,
      0,
      PS *
        k(t, [
          [p0 + 0.35, 0.1],
          [p1, 1, 'out'],
        ]),
      PS,
      capOn ? 1 : 0,
    );
    r.cap.drips.forEach((d, i) =>
      d.setAttribute(
        'transform',
        d
          .getAttribute('transform')
          .replace(
            /scale\([^)]*\)/,
            `scale(1 ${clamp((t - p0 - 0.6 - i * 0.25) / 1.0).toFixed(3)})`,
          ),
      ),
    );
    // held in the teeth from the bite to the toss: it sits level, its bitten edge in her mouth
    const holding = t >= PAN.grab && t < PAN.rel + 0.05,
      ang = Math.atan2(W0.h[1], W0.h[0]) / D;
    r.held.opacity = holding ? 1 : 0;
    r.held.x = 26;
    r.held.y = -3;
    r.held.r = -ang + 5 + 4 * Math.sin(t * 9) * (t > 4.3 ? 1 : 0);
    // the toss: the pancake flips from the mouth to the crown, landing with a squash
    const u = (t - PAN.rel) / (PAN.land - PAN.rel),
      flying = u > 0 && u < 1;
    if (flying) {
      const pr = panBody(PAN.rel),
        Wr = worlds(pr),
        a = Math.atan2(Wr.h[1], Wr.h[0]) / D;
      const s0 = world(Wr, pr, 'j', 181, 40),
        m = rot(26, -3, a),
        start = [s0[0] + m[0], s0[1] + m[1]];
      const end = world(W0, p, 'h', 150, 21),
        e = easeOut(u) * 0.5 + u * 0.5;
      place(
        r.fly,
        lerp(start[0], end[0], e),
        lerp(start[1], end[1], e) - 60 * 4 * u * (1 - u),
        720 * u,
        PS,
        PS,
        1,
      );
    } else {
      place(r.fly, 0, 0, 0, 1, 1, 0);
    }
    const wear = t >= PAN.land,
      hatOff = clamp((t - 6.35) / 0.45);
    r.hat.opacity = wear && hatOff < 1 ? 1 : 0;
    r.hat.s = PS * lerp(1, 0, easeIn(hatOff));
    r.hat.y = -90 * easeOut(hatOff) - 3 * bump(t, PAN.land, PAN.land + 0.15);
    r.hat.r =
      -14 + 7 * Math.sin((t - PAN.land) * 13) * Math.exp(-(t - PAN.land) * 2.4);
    r.hat.sy = wear
      ? r.hat.s *
        (1 - 0.22 * Math.exp(-(t - PAN.land) * 14) * (t > PAN.land ? 1 : 0))
      : 0;
    const W = sync(r, p);
    crumbs(
      r.crumbs,
      world(W, p, 'j', 186, 40),
      t - PAN.grab < 0.7 ? t - PAN.grab : -1,
      9,
    );
    return p;
  },
});

// ---------- 2. India: a bat held in the teeth, a neck-twist swing, the ball is struck and flies for six ----------
const CR = {
  bowl: 0.55,
  bounce: 1.2,
  hit: 2.0,
  hold: 0.11,
  hitAng: 60,
  hitAt: [62, -18.5],
}; // hitAt: where on the bat the ball lands (bat units; -y is the face)
CR.fly = CR.hit + CR.hold;
function batAngle(t) {
  return k(t, [
    [0, -72],
    [1.0, -72],
    [1.7, -150, 'out'],
    [1.84, -150],
    [CR.hit, CR.hitAng, 'in'],
    [CR.fly, CR.hitAng],
    [2.45, 112, 'out'],
    [3.0, -72, 'io'],
  ]);
}
function criBody(t) {
  const look = k(t, [
    [0.3, 0],
    [0.8, 1],
    [1.4, 1],
    [1.7, 0],
  ]);
  const nk = k(t, [
    [1.0, 0],
    [1.7, -20, 'out'],
    [1.84, -20],
    [CR.hit, 22, 'in'],
    [CR.fly, 22],
    [2.4, 9],
    [3.0, 0],
  ]);
  const crouch = k(t, [
    [1.55, 0],
    [1.84, 1, 'out'],
    [CR.hit, 0.3],
    [CR.fly + 0.3, 0],
  ]); // she sinks into the shot
  const flick = bump(t, 1.95, 2.45);
  const hp = win(t, 3.1, 4.3) ? hop((t - 3.1) / 1.2) : {};
  return add(
    {
      body: { r: nk * 0.14 + 3 * crouch, y: 5 * crouch },
      neck: { r: nk + 5 * look },
      n2: { r: nk * 0.3 },
      h: { r: -nk * 0.25 + 6 * look },
      j: { r: 3 },
      e: { r: -26 * flick - 10 * look },
      t: { r: 18 * flick + 3 * look },
    },
    hp,
  );
}
const BAT_AT = [180, 38];
// a point on the bat (bat units, bat turned by ba) in stage coordinates for pose p
const batPoint = (p, ba, lx, ly) => {
  const o = rot(lx, ly, ba);
  return world(worlds(p), p, 'j', BAT_AT[0] + o[0], BAT_AT[1] + o[1]);
};
clip({
  id: 'cricket',
  n: 'J2',
  title: 'Cricket six',
  insight: 'India',
  label: 'Cricket six',
  text: 'A ball bounces in. She holds a cricket bat in her teeth, winds up with a neck twist and swings. The bat meets the ball with a flash, the ball sails out of the top of the frame, a sign pops up and she hops for joy.',
  vb: [-70, -118, 420, 378],
  len: 5,
  still: 2.1,
  shot: 2.0,
  shotTimes: [1.0, 1.82, 1.96, 2.06, 2.4, 3.2],
  init(r) {
    place(make(r.back, 'stumps'), -44, 255);
    r.swoosh = el(
      'path',
      { d: 'M0 0', style: stroke('sky', 7), 'data-name': 'bat swoosh' },
      r.front,
    );
    r.bat = attach(r, 'bat', 'j', { at: BAT_AT, r: -72 });
    r.hit = make(r.front, 'impact');
    r.ball = make(r.front, 'cricketBall');
    r.ghost = [0, 1].map(() => make(r.front, 'cricketBall'));
    r.six = make(r.front, 'sixBurst');
    text(r.six, 0, 7.5, 21, 'SIX', 'navy');
  },
  pose(t, r) {
    const ba = batAngle(t),
      p = criBody(t),
      BS = 1.4;
    r.bat.r = ba + 6 * Math.sin(t * 10) * bump(t, 3.1, 4.3);
    sync(r, p);
    // where the ball meets the bat: the face of the blade at the moment of the hit
    if (!r.C) {
      r.C = batPoint(criBody(CR.hit), CR.hitAng, CR.hitAt[0], CR.hitAt[1]);
    }
    const C0 = r.C,
      bx = 292;
    const pos = (tt) => {
      // ball position and scale at time tt
      if (tt < CR.bowl) {
        return null;
      }
      if (tt < CR.bounce) {
        const u = (tt - CR.bowl) / (CR.bounce - CR.bowl);
        return [lerp(352, bx, u), lerp(-50, 247, easeIn(u)), 1];
      }
      if (tt < CR.hit) {
        const u = (tt - CR.bounce) / (CR.hit - CR.bounce);
        return [lerp(bx, C0[0], u), lerp(247, C0[1], easeOut(u)), 1];
      }
      if (tt < CR.fly) {
        return [C0[0], C0[1], 1];
      }
      const u = (tt - CR.fly) / 1.0;
      if (u >= 1) {
        return null;
      }
      return [C0[0] + 230 * u, C0[1] - 600 * u + 230 * u * u, 1 - 0.4 * u];
    };
    const b = pos(t),
      squash = bump(t, CR.hit - 0.01, CR.fly + 0.03); // the ball flattens against the bat for the hit
    if (b) {
      place(
        r.ball,
        b[0],
        b[1],
        t * 500,
        b[2] * BS * (1 - 0.3 * squash),
        b[2] * BS * (1 + 0.25 * squash),
        1,
      );
    } else {
      place(r.ball, 0, 0, 0, 1, 1, 0);
    }
    r.ghost.forEach((g, i) => {
      const q = t >= CR.fly && t < CR.fly + 1 ? pos(t - 0.06 * (i + 1)) : null;
      if (q && t - 0.06 * (i + 1) >= CR.fly) {
        place(g, q[0], q[1], t * 500, q[2] * BS, q[2] * BS, 0.34 - 0.14 * i);
      } else {
        place(g, 0, 0, 0, 1, 1, 0);
      }
    });
    // the swing leaves a sky-blue arc behind the bat, and the hit a yellow flash on the ball
    if (t > 1.84 && t < CR.fly + 0.15) {
      const t1 = Math.min(t, CR.hit),
        pts = [];
      for (let i = 0; i <= 18; i++) {
        const tt = lerp(Math.max(1.84, t1 - 0.12), t1, i / 18),
          q = batPoint(criBody(tt), batAngle(tt), 70, -3);
        pts.push(`${q[0].toFixed(1)} ${q[1].toFixed(1)}`);
      }
      r.swoosh.setAttribute('d', `M${pts.join('L')}`);
      r.swoosh.style.opacity =
        t < CR.hit ? 0.75 : Math.max(0, 0.75 - (t - CR.hit) * 5);
    } else {
      r.swoosh.style.opacity = 0;
    }
    const hu = (t - CR.hit) / 0.32;
    place(
      r.hit,
      C0[0],
      C0[1],
      12 * hu,
      lerp(0.5, 1.35, easeOut(clamp(hu))),
      lerp(0.5, 1.35, easeOut(clamp(hu))),
      win(hu, 0, 1) ? 1 - hu * hu : 0,
    );
    const su = (t - 2.45) / 0.35,
      off = clamp((t - 4.0) / 0.35);
    place(
      r.six,
      30,
      -72,
      8 * Math.sin(t * 7) * clamp(su),
      lerp(0, 1, easeBack(clamp(su))),
      lerp(0, 1, easeBack(clamp(su))),
      t >= 2.45 && off < 1 ? 1 - off : 0,
    );
    return p;
  },
});

// ---------- 3. Australia: big kangaroo hops, a koala drops from a gum branch ----------
const KG = {
  hops: [
    [0.5, 0, 115],
    [1.3, 115, 230],
    [3.35, 230, 115],
    [4.15, 115, 0],
  ],
  dur: 0.78,
  ky: -50,
};
const BR = -42,
  KS = 1.25,
  SIT = -112,
  KOALA = { x: 84, drop: 1.4, land: 1.95, up: 3.05, back: 3.7 };
function kangBody(t) {
  let x = 0,
    y = 0,
    air = 0,
    squash = 0,
    crouch = 0;
  for (const [a, x0, x1] of KG.hops) {
    if (t >= a - 0.16 && t < a) {
      crouch = Math.sin((Math.PI * 0.5 * (t - a + 0.16)) / 0.16);
    }
    if (t >= a && t < a + KG.dur) {
      const u = (t - a) / KG.dur;
      air = Math.sin(Math.PI * u);
      y = KG.ky * air;
      x = lerp(x0, x1, EASEIO(u));
    } else if (t >= a + KG.dur && t < a + KG.dur + 0.22) {
      squash = Math.sin((Math.PI * (t - a - KG.dur)) / 0.22);
    }
  }
  if (!KG.hops.some(([a]) => t >= a && t < a + KG.dur)) {
    x =
      t < 1.3 + KG.dur
        ? t < 0.5
          ? 0
          : 115
        : t < 3.35
          ? 230
          : t < 4.15 + KG.dur
            ? t < 4.15
              ? 230
              : 0
            : 0;
  }
  // between hops, stand where the last hop ended
  if (t >= 0.5 + KG.dur && t < 1.3) {
    x = 115;
  } else if (t >= 1.3 + KG.dur && t < 3.35) {
    x = 230;
  } else if (t >= 3.35 + KG.dur && t < 4.15) {
    x = 115;
  } else if (t >= 4.15 + KG.dur) {
    x = 0;
  }
  const facing = k(t, [
    [2.9, 1],
    [2.92, -1],
    [5.0, -1],
    [5.02, 1],
  ]);
  const look = bump(t, 2.3, 3.0);
  return {
    x,
    y,
    facing,
    p: {
      root: {
        x,
        y,
        sx: facing * (1 + 0.06 * squash - 0.02 * crouch),
        sy: 1 - 0.14 * squash - 0.1 * crouch + 0.04 * air,
        r: -5 * air * facing,
      },
      neck: { r: -6 * air + 5 * squash - 6 * look },
      h: { r: -5 * air + 5 * squash - 8 * look },
      e: { r: -26 * air + twitch2(t, 1.95, -14) - 24 * look },
      t: { r: 34 * air - 8 * squash },
      fl: { r: -30 * air, px: 148, py: 168 },
      flk: { r: 28 * air },
      ffl: { r: -26 * air, px: 148, py: 168 },
      fflk: { r: 24 * air },
      hl: { r: 14 * air, px: 36, py: 165 },
      fhl: { r: 10 * air, px: 50, py: 165 },
      hlk: { r: -6 * air },
      fhlk: { r: -5 * air },
      body: { r: -3 * air },
    },
  };
}
function EASEIO(u) {
  return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
}
const arm = (g, a) =>
  g.setAttribute(
    'transform',
    `translate(${g.side * 11.5} -21) rotate(${(g.side > 0 ? -a : a).toFixed(1)})`,
  );
const BACK = [118, 166]; // her pouch, in logo coordinates (body bone): the koala rides here, in front of her
const RIDE = { drop: 0.28, land: 0.62, off: 4.95, home: 5.6 };
clip({
  id: 'kangaroo',
  n: 'J3',
  title: 'Kangaroo hop and drop bear',
  insight: 'Australia',
  label: 'Kangaroo hops',
  text: 'A koala drops from the gum branch into the pouch on her side. She bounds across the stage in big kangaroo hops with the joey peeking out, then hops home and the koala springs back up to the branch.',
  vb: [-60, -175, 520, 440],
  wide: true,
  len: 6,
  still: 1.7,
  shot: 1.0,
  shotTimes: [0.15, 0.45, 1.0, 1.7, 3.6, 5.3],
  init(r) {
    r.branch = make(r.back, 'branch');
    r.branch.setAttribute('data-shift', '1');
    r.pouch = attach(r, 'pouchBack', 'body', { at: BACK });
    r.koala = make(r.front, 'koala'); // in front of her torso, so the joey is seen riding, not hiding behind her
    r.lip = make(r.front, 'pouchLip');
    r.dust = [0, 1, 2].map(() => make(r.back, 'puffDust'));
  },
  pose(t, r) {
    const { p } = kangBody(t);
    const back = (tt) => {
      const q = kangBody(tt);
      return world(worlds(q.p), q.p, 'body', BACK[0], BACK[1]);
    };
    // gum leaves sway
    r.branch.setAttribute('transform', `translate(0 ${BR})`);
    r.branch.leaves.forEach((lf, i) =>
      lf.setAttribute(
        'transform',
        `translate(${lf.dataset.x} ${lf.dataset.y}) rotate(${(+lf.dataset.a + 5 * Math.sin((t * 2 * Math.PI) / 3 + i)).toFixed(1)})`,
      ),
    );
    // koala: sits on the branch, drops onto her back, clings on through the hops, springs back up to the branch
    const home = [KOALA.x, SIT];
    let x = home[0],
      y = home[1],
      sx = 1,
      sy = 1,
      rotK = 0,
      aL = 0;
    if (t >= RIDE.drop && t < RIDE.land) {
      // falls, arms out, lands on her back
      const u = (t - RIDE.drop) / (RIDE.land - RIDE.drop),
        L = back(t);
      x = lerp(home[0], L[0], easeIn(u));
      y = lerp(home[1], L[1] + 12, easeIn(u));
      aL = 150;
      rotK = 8 * Math.sin(u * 9);
      sy = 1.1;
      sx = 0.94;
    } else if (t >= RIDE.land && t < RIDE.off) {
      // rides: hugs her back, bounces with every hop
      const L = back(t),
        q = clamp((t - RIDE.land) / 0.35),
        sq = lerp(0.62, 1, easeBack(q));
      x = L[0];
      y =
        L[1] +
        12 -
        5 *
          Math.exp(-(t - RIDE.land) * 5) *
          Math.abs(Math.sin((t - RIDE.land) * 13));
      sy = sq;
      sx = lerp(1.25, 1, easeBack(q));
      aL = 40 + 12 * Math.sin(t * 14);
    } else if (t >= RIDE.off && t < RIDE.home) {
      // springs back to the branch
      const u = (t - RIDE.off) / (RIDE.home - RIDE.off),
        L = back(RIDE.off);
      x = lerp(L[0] + 0, home[0], easeOut(u));
      y = lerp(L[1] + 12, home[1], easeOut(u)) - 40 * 4 * u * (1 - u);
      aL = 120 * (1 - u);
      rotK = 360 * u;
      sy = 1 + 0.08 * Math.sin(Math.PI * u);
    }
    // the pouch lip rides on the llama's body: same position and turn as the pouch patch, drawn over the joey's legs
    const PL = back(t),
      q0 = kangBody(t),
      fc = q0.facing;
    place(
      r.lip,
      PL[0],
      PL[1] + 3,
      fc * ((q0.p.root.r || 0) + (q0.p.body.r || 0)),
      1,
      1,
      1,
    );
    place(r.koala, x, y, rotK, sx * KS, sy * KS, 1);
    arm(r.koala.armL, aL);
    arm(r.koala.armR, aL);
    sync(r, p);
    r.dust.forEach((g, i) => {
      const u = (t - RIDE.land) / 0.5,
        d = i - 1,
        L = back(RIDE.land);
      place(
        g,
        L[0] + d * 22 * u,
        L[1] + 14 - 10 * u,
        0,
        0.8 + 1.2 * u,
        0.8 + 1.0 * u,
        win(u, 0, 1) ? 0.6 * (1 - u) : 0,
      );
    });
    return p;
  },
});

// ---------- 4. Spain: dips a churro in chocolate, then bites the dipped tip off ----------
const CH = { x: 262, table: 133, dip: 1.28, slide: 2.55, bite: 2.88, cs: 1.2 }; // cs: the cup's scale
const CH_AT = [180, 38],
  CH_R = -24;
// the churro points up while carried, and tips steeply down to dip into the cup
const chR = (t) =>
  k(t, [
    [0.7, CH_R],
    [1.1, -20, 'out'],
    [1.62, -20],
    [1.95, CH_R, 'io'],
  ]);
function chBody(t) {
  const lv = k(t, [
    [0, 0],
    [0.35, 0.15],
    [1.0, 0.82, 'out'],
    [CH.dip, 1],
    [1.62, 1],
    [1.95, 0.5, 'io'],
    [2.5, 0.28],
    [3.0, 0.3],
    [3.6, 0.3],
    [4.2, 0],
    [4.7, 0.0],
  ]);
  const jaw = k(t, [
    [2.5, 2],
    [2.62, 34],
    [CH.bite - 0.04, 34],
    [CH.bite, 3, 'in'],
    [3.0, 3],
    [4.3, 2],
  ]);
  const ch = chewing(t, 3.0, 4.35);
  const nod = k(t, [
    [1.95, 0],
    [2.4, -1],
    [CH.bite, -1],
    [3.2, 0],
  ]);
  return add(lean(lv), {
    neck: { r: -4 * nod },
    h: { r: -9 * nod + ch.nod },
    j: { r: jaw + ch.r, x: ch.x },
    mouth: ch.r ? ch.mouth : undefined,
    e: { r: twitch2(t, CH.bite + 0.1, -18) + twitch2(t, 4.35, -14) },
    t: { r: twitch2(t, 1.5, 14) + twitch2(t, 3.6, 12) },
  });
}
const slideAt = (t) =>
  k(t, [
    [1.0, 0],
    [1.28, 14, 'out'],
    [1.62, 14],
    [1.95, 0],
    [CH.slide - 0.1, 0],
    [CH.slide + 0.1, 26, 'out'],
    [4.45, 26],
    [4.9, 0, 'io'],
  ]);
const churroTip = (p, sl, t) => {
  const o = rot(46 - sl, 0, chR(t));
  return world(worlds(p), p, 'h', CH_AT[0] + o[0], CH_AT[1] + o[1]);
};
clip({
  id: 'churros',
  n: 'J4',
  title: 'Churros and chocolate',
  insight: 'Spain',
  label: 'Churros and chocolate',
  text: 'A churro held in her teeth gets dipped into a cup of hot chocolate. It comes out with a chocolate tip. She pulls it in, bites the tip off and chews.',
  vb: [-30, -30, 340, 290],
  len: 5,
  still: 3.0,
  shot: 2.9,
  shotTimes: [0.3, 1.4, 1.95, 2.75, 2.95, 3.7],
  init(r) {
    place(make(r.back, 'teaTable'), CH.x, 255);
    r.cup = make(r.back, 'chocCup');
    place(r.cup, CH.x, CH.table, 0, CH.cs);
    r.ch = attach(r, 'churro', 'h', { at: CH_AT, r: CH_R }); // on the head, so the jaw closes on it rather than carrying it
    r.bites = biteMask(r, r.ch.g, [
      [52, -2],
      [44, -7],
      [43, 6],
    ]);
    r.front1 = make(r.front, 'chocCupFront');
    place(r.front1, CH.x, CH.table, 0, CH.cs);
    r.drop = make(r.front, 'chocDrop');
    r.bits = [0, 1, 2, 3, 4, 5].map(() => make(r.front, 'crumb', 'crust'));
  },
  pose(t, r) {
    const p = chBody(t),
      sl = slideAt(t);
    // the coat appears as the churro leaves the chocolate
    const coat = k(t, [
      [1.3, 0],
      [1.75, 1, 'out'],
      [4.5, 1],
      [4.95, 0],
    ]); // it wears off as the bitten tip grows back, so the loop closes
    r.ch.g.coat.setAttribute(
      'transform',
      `translate(46 0) scale(${coat.toFixed(3)} 1) translate(-46 0)`,
    );
    const cr = Math.cos(chR(t) * D),
      sr = Math.sin(chR(t) * D);
    r.ch.x = -sl * cr;
    r.ch.y = -sl * sr;
    r.ch.r = chR(t);
    const bitten = k(t, [
      [CH.bite - 0.01, 0],
      [CH.bite + 0.03, 1, 'out'],
      [4.55, 1],
      [4.95, 0, 'back'],
    ]);
    r.bites.forEach((c, i) =>
      c.setAttribute('r', Math.max(0, (i ? 8 : 14) * bitten)),
    );
    const W = sync(r, p);
    // ripple on the dip, and a drop that falls from the tip into the cup
    const ru = (t - CH.dip) / 0.5;
    r.cup.surf.setAttribute('rx', win(ru, 0, 1) ? 4 + 14 * ru : 0);
    r.cup.surf.setAttribute('ry', win(ru, 0, 1) ? (4 + 14 * ru) * 0.2 : 0);
    r.cup.surf.style.opacity = win(ru, 0, 1) ? 1 - ru : 0;
    const du = (t - 1.9) / 0.5,
      t0 = churroTip(chBody(1.9), slideAt(1.9), 1.9);
    place(
      r.drop,
      lerp(t0[0], CH.x + 8 * CH.cs, du),
      lerp(t0[1], CH.table - 29 * CH.cs, easeIn(clamp(du))),
      0,
      1,
      1,
      win(du, 0, 1) ? 1 : 0,
    );
    crumbs(
      r.bits,
      world(W, p, 'j', 205, 40),
      t - CH.bite < 0.7 ? t - CH.bite : -1,
      12,
    );
    return p;
  },
});
