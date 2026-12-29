// Canada: on skates, stick in her teeth, she fires the puck into the net.
import {
  APART,
  add,
  along,
  attach,
  bodice,
  box,
  bump,
  clamp,
  DRAW,
  EARS_IN,
  frontLeg,
  GROUND,
  hatEars,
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
  trace,
  turnOf,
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
/** The stick: her teeth hold it GRIP units from the top, REACH from the heel of the blade. */
const GRIP = 4;
const REACH = 150;
DRAW.stick = (g) => {
  line(g, `M${-GRIP} 0L${REACH} 0`, INK.wood, 6.5, 'shaft');
  // the blade turns forward from the heel
  shape(
    g,
    `M${REACH - 9}-3C${REACH - 2}-12 ${REACH - 4}-28 ${REACH - 10}-41C${REACH - 7}-45 ${REACH}-45 ${REACH + 3}-41C${REACH + 8}-26 ${REACH + 9}-10 ${REACH + 5} 2C${REACH + 2} 5 ${REACH - 6} 4 ${REACH - 9}-3Z`,
    INK.white,
    'blade',
  );
  for (const y of [-14, -23, -32]) {
    line(
      g,
      `M${REACH - 4} ${y}L${REACH + 6} ${y - 1}`,
      INK.black,
      3,
      'blade tape',
    );
  }
};
DRAW.puck = (g) => {
  box(g, -11, -8, 22, 8, 3, '#0d0c14', 'puck');
  oval(g, 0, -8, 11, 3, '#4b4a63', 'puck top');
};

const SHOT = 2.35;
const GOAL = SHOT + 0.24;
/** The stick's angle when the blade meets the puck. */
const CONTACT = 97;
const LEAN = 0.96;
const stickAngle = (t) =>
  k(t, [
    [0, CONTACT + 1],
    [1.25, CONTACT + 1],
    [2.02, 190],
    [2.14, 191],
    [SHOT, CONTACT, 'in'],
    [2.6, 10, 'out'],
    [2.9, -10, 'out'],
    [4.5, -10],
    [5.5, CONTACT + 1],
  ]);

function body(t) {
  const lv = k(t, [
    [0, LEAN],
    [1.3, LEAN],
    [2.05, LEAN * 0.8],
    [SHOT, LEAN, 'in'],
    [2.9, -0.05, 'out'],
    [4.4, -0.05],
    [5.5, LEAN],
  ]);
  // She glides: back for the wind-up, forward with the shot.
  const x = k(t, [
    [0, -60],
    [1.2, -60],
    [2.05, -70],
    [SHOT, -60, 'in'],
    [3, -38, 'out'],
    [4.3, -46],
    [5.6, -60],
  ]);
  const joy =
    t > 2.9 && t < 4.4
      ? Math.abs(Math.sin(((t - 2.9) / 1.5) * 3 * Math.PI))
      : 0;
  const push = bump(t, 1.75, SHOT + 0.1);
  return add(lean(lv), EARS_IN, {
    root: { x, y: -BLADE - 15 * joy },
    neck: { r: -6 * joy },
    h: { r: -5 * joy },
    j: { r: 3 },
    t: { r: 10 + 18 * joy + 14 * bump(t, 2, 2.7) },
    fl: frontLeg(APART.near, 0.3 * joy),
    flk: { r: 24 * joy },
    ffl: frontLeg(APART.far, 0.42 * push + 0.3 * joy),
    fflk: { r: 30 * push + 24 * joy },
    hl: { r: 9 * joy },
    fhl: { r: -5 * joy },
  });
}
const mouth = (t) => {
  const p = body(t);
  return world(worlds(p), p, 'h', 178, 38);
};

scene({
  id: 'hockey',
  title: 'Slap shot',
  text: 'On skates in a maple leaf jersey, she winds up with the stick in her teeth and slaps the puck into the net. The goal light flashes and she hops about.',
  len: 6,
  still: 0,
  init(r) {
    box(r.back, -68, GROUND - 2, 436, 10, 5, ICE, 'ice');
    box(r.back, 278, GROUND - 2, 5, 10, 0, INK.red, 'goal line');
    r.scratches = [0, 1, 2].map((i) =>
      line(
        r.back,
        `M${-40 + i * 90} ${GROUND + 3}L${-4 + i * 90} ${GROUND + 3}`,
        INK.white,
        2,
        'marks on the ice',
      ),
    );

    // the net: a red frame open to the left, seen from the side. The puck is
    // drawn first, so it ends up inside the mesh.
    r.puck = make(r.back, 'puck');
    r.net = line(r.back, 'M0 0', INK.snow, 1.8, 'net');
    line(
      r.back,
      `M284 ${GROUND - 1}L284 154L328 154C346 170 360 212 362 ${GROUND - 1}L284 ${GROUND - 1}`,
      INK.red,
      7,
      'goal frame',
    );
    // the goal light on its post
    box(r.back, 345, 92, 5, 162, 2, INK.shade, 'light post');
    r.glow = oval(r.back, 347.5, 84, 38, 38, INK.red, 'glow');
    shape(r.back, 'M333 92C333 66 362 66 362 92Z', '#8f1526', 'goal light');
    r.lamp = shape(
      r.back,
      'M333 92C333 66 362 66 362 92Z',
      '#ff5a5a',
      'goal light on',
    );
    box(r.back, 330, 90, 35, 7, 2, INK.snow, 'light base');

    r.trail = [0, 1, 2].map(() => line(r.back, 'M0 0', INK.water, 3, 'speed'));
    r.swoosh = line(r.back, 'M0 0', INK.water, 10, 'swing');
    r.spray = Array.from({ length: 8 }, () =>
      oval(r.front, 0, 0, 3.4, 3.4, INK.white, 'ice spray'),
    );
    attach(r, 'jersey', 'body');
    r.level = shoes(r, 'skate');
    r.stick = attach(r, 'stick', 'h', { at: [178, 38], layer: 'mid' });
    attach(r, 'hockeyHelmet', 'h', { at: [152, 22], r: -4 });
    r.ears = hatEars(
      r,
      [
        [144, 5, -14],
        [159, 5, 8],
      ],
      0.9,
    );
    // Scale the stick so its blade just touches the ice at the shot.
    const m = mouth(SHOT);
    r.size =
      (GROUND - 2 - m[1]) / (REACH * Math.sin(CONTACT * (Math.PI / 180)) + 4);
    const heel = along(m, CONTACT, REACH * r.size);
    r.spot = heel[0] + 42 * r.size + 9;
  },
  pose(t, r) {
    const p = body(t);
    r.stick.s = r.size;
    r.stick.r = stickAngle(t) - turnOf(worlds(p), 'h');
    r.ears.forEach((ear, i) => {
      ear.r =
        ear.rest +
        (i ? 1 : -1) * 12 * bump(t, 2.9, 4.4) * Math.abs(Math.sin(t * 9));
    });
    r.level(worlds(p));
    sync(r, p);

    // The puck waits, crosses the line, and the net catches it. A new one slides in for the next shot.
    const caught = 340;
    let x = r.spot;
    let shown = 1;
    if (t >= SHOT && t < 4.6) {
      x =
        t < GOAL
          ? lerp(r.spot, caught, (t - SHOT) / (GOAL - SHOT))
          : lerp(caught, 324, 1 - Math.exp(-(t - GOAL) * 4));
      shown = clamp((4.6 - t) / 0.3);
    } else if (t >= 4.6) {
      const u = clamp((t - 4.6) / 1.2);
      x = lerp(-80, r.spot, 1 - (1 - u) ** 2);
      shown = clamp(u * 5);
    }
    place(r.puck, x, GROUND + 2, 0, 1, 1, shown);
    const flying = t > SHOT && t < GOAL;
    r.trail.forEach((mark, i) => {
      const y = GROUND - 1 - i * 5;
      mark.setAttribute(
        'd',
        `M${Math.max(r.spot, x - 52 + i * 9)} ${y}L${x - 14} ${y}`,
      );
      mark.style.opacity = flying ? 0.8 : 0;
    });

    const hit =
      t > GOAL
        ? 13 * Math.exp(-(t - GOAL) * 4.5) * Math.cos((t - GOAL) * 22)
        : 0;
    let mesh = '';
    for (let i = 0; i <= 5; i++) {
      const top = [284 + i * 9, 154];
      const foot = [284 + i * 15.5, GROUND - 2];
      mesh += `M${top}Q${lerp(top[0], foot[0], 0.55) + 7 + (hit * i) / 4} 214 ${foot}`;
    }
    for (let j = 1; j <= 5; j++) {
      const y = 154 + j * 17;
      const back = 330 + 31 * (1 - (1 - j / 6) ** 2);
      mesh += `M284 ${y}Q${(284 + back) / 2} ${y + 4} ${back + (hit * j) / 6} ${y}`;
    }
    r.net.setAttribute('d', mesh);

    const alarm =
      t > GOAL && t < 4.5 ? 0.5 + 0.5 * Math.cos((t - GOAL) * 12) : 0;
    r.lamp.style.opacity = alarm;
    r.glow.style.opacity = alarm * 0.38;

    const swinging = t > 2.14 && t < 2.7;
    r.swoosh.style.opacity = swinging ? 0.5 * clamp((2.7 - t) / 0.25) : 0;
    if (swinging) {
      const from = Math.max(2.14, t - 0.1);
      r.swoosh.setAttribute(
        'd',
        trace((u) => {
          const at = lerp(from, t, u);
          return along(mouth(at), stickAngle(at), (REACH + 2) * r.size);
        }),
      );
    }
    r.spray.forEach((bit, i) => {
      const u = (t - SHOT) / (0.35 + 0.05 * (i % 3));
      const a = -0.35 - i * 0.16;
      bit.setAttribute('cx', r.spot - 14 + Math.cos(a) * (40 + i * 5) * u);
      bit.setAttribute(
        'cy',
        GROUND - 4 + Math.sin(a) * (40 + i * 5) * u + 40 * u * u,
      );
      bit.style.opacity = u > 0 && u < 1 ? 1 - u : 0;
    });
    return p;
  },
});
