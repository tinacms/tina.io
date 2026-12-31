// Canada: on skates, stick in her teeth, she sweeps the puck along the ice and flicks it into the net.
import {
  APART,
  add,
  attach,
  bodice,
  box,
  bump,
  clamp,
  DRAW,
  EARS_IN,
  el,
  frontLeg,
  GROUND,
  hatEar,
  INK,
  k,
  lean,
  lerp,
  line,
  make,
  oval,
  place,
  scene,
  shape,
  shoes,
  sync,
  world,
  worlds,
} from './shared';

const ICE = '#d8ecfb';
/** The blades lift her this far off the ice. */
const BLADE = 9;

DRAW.jersey = (g) => {
  shape(g, bodice(4), INK.white, 'jersey');
  shape(
    g,
    'M31 172C60 175 104 175 133.3 170L133 192C120 197 100 195 88 195C70 195 56 197 36 200C33 190 31.6 181 31 172Z',
    INK.red,
    'jersey stripe',
  );
  shape(
    g,
    'M31.5 178.5C60 181.5 104 181.5 133.3 176.5L133.2 181C104 186 60 186 32 183Z',
    INK.white,
    'jersey line',
  );
  shape(
    g,
    'M116 109C126 126 133 148 133.2 162L121 160C119 142 113 126 104 115.6Z',
    INK.red,
    'jersey collar',
  );
  // a maple leaf
  shape(
    g,
    'M78 128L82 135L88 132L86.5 143L93 139L95 143L103 142L99.5 149L102.5 151.500L91 160L92 164L80 162.500L80 170L76 170L76 162.500L64 164L65 160L53.5 151.500L56.5 149L53 142L61 143L63 139L69.5 143L68 132L74 135Z',
    INK.red,
    'maple leaf',
  );
};
DRAW.hockeyHelmet = (g) => {
  // origin at the brow
  shape(
    g,
    'M-20 9C-24-10-14-20 0-20C13-20 20-12 20 0L8 1C6 5 4 8 2 12L-8 14C-14 15-19 13-20 9Z',
    INK.red,
    'helmet',
  );
  shape(
    g,
    'M-21 1C-14-4 8-7 19.5-6L20 0L8 1C-2 0-14 3-20.5 7Z',
    INK.white,
    'helmet stripe',
  );
};
DRAW.skate = (g) => {
  // origin on the ground under the hoof, like the clogs
  box(g, -21, 3, 42, 4, 2, INK.shade, 'blade');
  line(g, 'M-13 0L-13 4M12 0L12 4', INK.shade, 4, 'blade posts');
  shape(
    g,
    'M-24-24C-18-20-3-20 3-24L6-14C12-13 20-12 20-5L19 1L-20 1C-24-4-26-14-24-24Z',
    '#4d5a80',
    'boot',
  );
  line(g, 'M-24.5-21C-18-17-4-17 3-21', INK.white, 4, 'boot cuff');
  line(g, 'M2-14L8-11M6-16L12-10', INK.white, 1.8, 'laces');
};
/** The shaft, from the heel of the blade to the butt end behind her cheek. */
const SHAFT = 194;
DRAW.stickBlade = (g) => {
  // origin at the heel, the sole along y 2, the toe towards the net
  shape(
    g,
    'M-5-4C-4-9 3-10 7-8C17-6 27-7 34-10C39-10 40-3 37 1C35 3 32 3 28 3L1 3C-3 3-6 0-5-4Z',
    INK.white,
    'blade',
  );
  line(g, 'M12-5L10 1M19-5L17 1M26-6L24 1', INK.shade, 2, 'blade tape');
};
DRAW.puck = (g) => {
  const side = box(g, -11, -8, 22, 8, 3, '#34334a', 'puck');
  side.style.stroke = INK.shade;
  side.style.strokeWidth = 1.4;
  oval(g, 0, -8, 10.5, 2.8, '#65648a', 'puck top');
};

// The shot: draw the puck back, sweep it forward, let it go off the toe.
const LOAD = 1.95;
const SHOT = 2.2;
const GOAL = SHOT + 0.2;
/** She taps her stick on the ice when it goes in, the way hockey players clap. */
const TAPS = [2.95, 3.3, 3.65];
const PASS = 4.55;
const CAUGHT = 5.4;
/** Where the net starts, and where the shot hits the back of it. */
const NET = 314;
const TARGET = [350, 218];

/** Small touches that keep the puck moving while she lines the shot up. */
const cradle = (t) =>
  Math.sin(t * 2 * Math.PI * 1.7) * clamp(t / 0.25) * clamp((1.45 - t) / 0.25);
const tapping = (t) => TAPS.reduce((sum, at) => sum + bump(t, at - 0.3, at), 0);

/**
 * The stick is led by its blade: this is where the heel is, and how far the toe
 * is turned up. The blade slides flat along the ice and only leaves it on the
 * follow-through and between taps, and it is always out in front of her.
 */
function blade(t) {
  const x = k(t, [
    [1.35, 212],
    [LOAD, 194],
    [SHOT, 242, 'in'],
    [SHOT + 0.2, 258, 'out'],
    [2.75, 220],
    [4.3, 216],
    [5.6, 212],
  ]);
  const up = k(t, [
    [SHOT - 0.02, 0],
    [SHOT + 0.2, 24, 'out'],
    [2.72, 0],
  ]);
  const turn = k(t, [
    [1.35, 0],
    [LOAD, 3],
    [SHOT - 0.04, 0],
    [SHOT + 0.2, -24, 'out'],
    [2.7, 0],
  ]);
  const give = -7 * bump(t, CAUGHT - 0.05, CAUGHT + 0.45);
  return {
    x: x + 8 * cradle(t) + give,
    y: GROUND - 4 - up - 17 * tapping(t),
    turn: turn - 7 * tapping(t),
  };
}

function body(t) {
  const lv = k(t, [
    [0, 0.88],
    [1.35, 0.88],
    [LOAD, 0.72],
    [SHOT, 1, 'in'],
    [SHOT + 0.25, 0.9, 'out'],
    [2.85, 0.7],
    [4.2, 0.7],
    [5.5, 0.88],
  ]);
  // She glides back to load the shot and forward through it.
  const x = k(t, [
    [1.3, -64],
    [LOAD, -69],
    [SHOT, -50, 'in'],
    [2.9, -44, 'out'],
    [4.2, -48],
    [5.6, -64],
  ]);
  const cheer = clamp((t - 2.6) * 4) * clamp((4.1 - t) * 4);
  const push = bump(t, LOAD - 0.1, SHOT + 0.45);
  const tap = tapping(t);
  return add(lean(lv), EARS_IN, {
    root: { x, y: -BLADE },
    neck: { r: 1.6 * cradle(t) - 3 * tap },
    h: { r: -4 * tap },
    j: { r: 3 },
    t: { r: 10 + 16 * cheer * Math.sin(t * 16) + 14 * push },
    fl: frontLeg(APART.near, 0),
    ffl: frontLeg(APART.far, 0),
    // her far back leg pushes off
    fhl: { r: 13 * push, y: -5 * push },
    fhlk: { r: 9 * push },
  });
}

scene({
  id: 'hockey',
  title: 'Wrist shot',
  text: 'On skates in a maple leaf jersey, she holds the stick in her teeth, sweeps the puck along the ice and flicks it into the net. The goal light flashes and she taps her stick on the ice.',
  len: 6,
  still: 0,
  init(r) {
    box(r.back, -68, GROUND - 2, 436, 10, 5, ICE, 'ice');
    box(r.back, NET - 6, GROUND - 2, 5, 10, 0, INK.red, 'goal line');
    for (const x of [-40, 50, 140]) {
      line(
        r.back,
        `M${x} ${GROUND + 3}L${x + 36} ${GROUND + 3}`,
        INK.white,
        2,
        'marks on the ice',
      );
    }

    // the goal light on its post, behind the net
    box(r.back, 342, 92, 5, 162, 2, INK.shade, 'light post');
    r.glow = oval(r.back, 344.5, 84, 38, 38, INK.red, 'glow');
    const dome = 'M330 92C330 66 359 66 359 92Z';
    shape(r.back, dome, '#8f1526', 'goal light');
    r.lamp = shape(r.back, dome, '#ff5a5a', 'goal light on');
    box(r.back, 327, 90, 35, 7, 2, INK.snow, 'light base');

    // the net: a red frame open to the left, seen from the side. The puck that
    // goes in is drawn first, so it ends up inside the mesh.
    r.scored = make(r.back, 'puck');
    r.net = line(r.back, 'M0 0', INK.snow, 1.8, 'net');
    line(
      r.back,
      `M${NET} ${GROUND - 1}L${NET} 160L338 160C352 176 362 214 364 ${GROUND - 1}L${NET} ${GROUND - 1}`,
      INK.red,
      7,
      'goal frame',
    );

    r.trail = [0, 1, 2].map(() => line(r.back, 'M0 0', INK.water, 3, 'speed'));
    attach(r, 'jersey', 'body');
    r.level = shoes(r, 'skate');
    // in front of her far legs, behind her lip and cheek
    r.stick = el('g', { 'data-name': 'stick' }, r.propMid);
    r.shaft = line(r.stick, 'M0 0', INK.wood, 6.5, 'shaft');
    r.blade = make(r.stick, 'stickBlade');
    const far = hatEar(r, [159, 9, 12], 0.9);
    attach(r, 'hockeyHelmet', 'h', { at: [152, 22], r: -4 });
    r.ears = [hatEar(r, [146, 7, -12], 0.9), far];
    // the puck on the near side of the blade
    r.puck = make(r.front, 'puck');
    r.spray = Array.from({ length: 9 }, () =>
      oval(r.front, 0, 0, 3.2, 3.2, INK.white, 'ice spray'),
    );
  },
  pose(t, r) {
    const p = body(t);
    const W = worlds(p);
    const cheer = clamp((t - 2.6) * 4) * clamp((4.1 - t) * 4);
    r.ears.forEach((ear, i) => {
      ear.r = ear.rest + (i ? 1 : -1) * 9 * cheer * Math.abs(Math.sin(t * 9));
    });
    r.level(W);
    sync(r, p);

    // The shaft runs from the heel of the blade through her teeth. It bends
    // under load, and springs straight as the puck goes.
    const heel = blade(t);
    const root = p.root;
    const hold = world(W, p, 'h', 177, 38.5);
    const reach = Math.hypot(hold[0] - heel.x, hold[1] - heel.y);
    const ux = (hold[0] - heel.x) / reach;
    const uy = (hold[1] - heel.y) / reach;
    const flex = k(t, [
      [LOAD - 0.05, 0],
      [SHOT - 0.07, 6],
      [SHOT + 0.03, 0, 'out'],
    ]);
    r.shaft.setAttribute(
      'd',
      `M0-3Q${(ux * reach * 0.42 + uy * -flex * 2).toFixed(1)} ${(uy * reach * 0.42 + ux * flex * 2).toFixed(1)} ${(ux * reach).toFixed(1)} ${(uy * reach).toFixed(1)}L${(ux * SHAFT).toFixed(1)} ${(uy * SHAFT).toFixed(1)}`,
    );
    r.stick.setAttribute(
      'transform',
      `translate(${(heel.x - root.x).toFixed(2)} ${(heel.y - root.y).toFixed(2)})`,
    );
    r.blade.setAttribute('transform', `rotate(${heel.turn.toFixed(2)})`);

    // The puck sits against the blade and rolls from heel to toe in the sweep.
    const floor = GROUND + 2;
    const onBlade = (at) =>
      blade(at).x +
      k(at, [
        [LOAD, 15],
        [SHOT, 35, 'in'],
      ]);
    let x = onBlade(t);
    let shown = 1;
    if (t >= SHOT) {
      // the next one is passed to her from behind
      const u = clamp((t - PASS) / (CAUGHT - PASS));
      x =
        t < CAUGHT
          ? lerp(-90, blade(CAUGHT).x + 15, 1 - (1 - u) ** 1.6)
          : blade(t).x + 15;
      shown = clamp(u * 8);
    }
    place(r.puck, x, floor, 0, 1, 1, shown);

    // The shot: low and rising, into the back of the net, then down to the ice.
    const from = onBlade(SHOT);
    const flight = (t - SHOT) / (GOAL - SHOT);
    const fallen = clamp((t - GOAL) / 0.36);
    const hop = 7 * bump(t, GOAL + 0.36, GOAL + 0.6);
    const sx = lerp(from, TARGET[0], clamp(flight)) - 10 * fallen;
    const sy =
      lerp(floor, TARGET[1], clamp(flight)) +
      (floor - TARGET[1]) * fallen ** 2 -
      hop;
    place(
      r.scored,
      sx,
      sy,
      -18 * clamp(flight) * (1 - fallen),
      1,
      1,
      flight >= 0 ? clamp((4.5 - t) / 0.3) : 0,
    );
    const slope = (TARGET[1] - floor) / (TARGET[0] - from);
    r.trail.forEach((mark, i) => {
      const end = sx - 15;
      const start = Math.min(end, Math.max(from, end - 46 + i * 10));
      const y = (at) => floor - 1 - i * 4 + (at - from) * slope;
      mark.setAttribute('d', `M${start} ${y(start)}L${end} ${y(end)}`);
      mark.style.opacity = flight > 0.1 && flight < 1 ? 0.8 : 0;
    });

    const hit =
      t > GOAL
        ? 7 * Math.exp(-(t - GOAL) * 4.5) * Math.cos((t - GOAL) * 22)
        : 0;
    let mesh = '';
    for (let i = 1; i <= 4; i++) {
      const top = [NET + i * 5.5, 160];
      const foot = [NET + i * 10.5, GROUND - 2];
      mesh += `M${top}Q${lerp(top[0], foot[0], 0.55) + 5 + (hit * i) / 4} 212 ${foot}`;
    }
    for (let j = 1; j <= 5; j++) {
      const y = 160 + j * 16;
      const back = 340 + 23 * (1 - (1 - j / 6) ** 2);
      const bulge = hit * (1 - Math.abs(j - 3) / 4);
      mesh += `M${NET} ${y}Q${(NET + back) / 2} ${y + 4} ${back + bulge} ${y}`;
    }
    r.net.setAttribute('d', mesh);

    const alarm =
      t > GOAL && t < 4.4 ? 0.5 + 0.5 * Math.cos((t - GOAL) * 12) : 0;
    r.lamp.style.opacity = alarm;
    r.glow.style.opacity = alarm * 0.38;

    // Ice flies off the blade in the sweep, and a little with each tap.
    r.spray.forEach((bit, i) => {
      const at = i < 5 ? SHOT - 0.09 + i * 0.02 : TAPS[(i - 5) % 3];
      const size = i < 5 ? 1 : 0.55;
      const u = (t - at) / (0.34 + 0.05 * (i % 3));
      const a = i < 5 ? -0.3 - i * 0.2 : -0.5 - (i % 2) * 1.9;
      bit.setAttribute(
        'cx',
        blade(at).x + 22 + Math.cos(a) * (34 + i * 4) * size * u,
      );
      bit.setAttribute(
        'cy',
        GROUND - 3 + (Math.sin(a) * (34 + i * 4) * u + 38 * u * u) * size,
      );
      bit.setAttribute('r', 3.2 * (i < 5 ? 1 : 0.75));
      bit.style.opacity = u > 0 && u < 1 ? 1 - u : 0;
    });
    return p;
  },
});
