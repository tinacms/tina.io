// China: she's sharing bamboo with two pandas when the baby sneezes in its sleep, and all three jump.
import {
  add,
  attach,
  box,
  bump,
  chewing,
  clamp,
  DRAW,
  edible,
  el,
  GROUND,
  INK,
  INSIDE,
  k,
  lean,
  lerp,
  line,
  make,
  mod,
  mouthfuls,
  oval,
  place,
  RAD,
  STANDING,
  scene,
  shape,
  sync,
  text,
  turnOf,
  win,
  world,
  worlds,
} from './shared';

const FUR = '#fbf6ea';
const FUR_SHADE = '#e3dccb';
/** Panda black, but light enough to show up on the dark band. */
const COAL = '#4a4d68';
const COAL_DARK = '#34364d';
const PAD = '#8f92ad';
const BAMBOO = '#8ccb5e';
const BAMBOO_DARK = '#5a9c3c';
const STEM = '#2f7f4f';
const STEM_DARK = '#235f3d';
const STRAW = '#e9c46a';
const STRAW_DARK = '#c79a3e';

const LEN = 11;
/** How long a shoot is, and how much of hers she has eaten when she loses it. */
const SHOOT = 80;
const EATEN = 34;

const SNEEZE = 4.2;
const SCARE = SNEEZE + 0.07;
const CATCH = 5.55;
const CALM = 7;
const GRAB = 8.35;
const UP = 9.1;
/** Her bites run over the end of the loop: 9.2 to 15, which is 4 on the clock. */
const BITES = { from: 9.2, every: 0.966, count: 6 };

/** Where the pandas sit. The one behind her faces the other way. */
const MOTHER = { x: 309, s: 1, flip: 1 };
const FRIEND = { x: -33, s: 0.86, flip: -1 };
const BABY = [221, GROUND - 5];
/** Bigger than life, or nobody on a phone would see who sneezed. */
const BABY_SIZE = 1.26;
const FACE = [-11, -100];
const NECK = [0, -88];

// ---------- drawing ----------
const leaf = 'M0 0C7-6 18-7 27 0C18 5 7 5 0 0Z';
const leafAt = (g, x, y, turn, size, tone) =>
  shape(
    el(
      'g',
      { transform: `translate(${x} ${y}) rotate(${turn}) scale(${size})` },
      g,
    ),
    leaf,
    tone,
    'bamboo leaf',
  );

DRAW.shoot = (g) => {
  // held in the mouth at 0,0, it goes on along +x and the leaves come last
  leafAt(g, 52, -2, -50, 0.8, BAMBOO_DARK);
  box(g, -9, -3.8, SHOOT, 7.6, 3, BAMBOO, 'bamboo');
  for (const x of [6, 23, 40, 56]) {
    box(g, x, -4.8, 3, 9.6, 1.5, BAMBOO_DARK, 'joint');
  }
  leafAt(g, 57, 3, 44, 0.75, STEM);
  leafAt(g, 68, 0, -24, 0.75, BAMBOO);
  leafAt(g, 68, 0, 18, 0.8, BAMBOO_DARK);
};
DRAW.puff = (g) => {
  shape(
    g,
    'M-9 2C-15-2-12-10-5-9C-4-16 6-16 7-9C14-10 16-1 9 2C4 5-4 5-9 2Z',
    INK.white,
    'puff',
  );
};
DRAW.straw = (g) => line(g, 'M-7 0L7-1', STRAW, 2.6, 'straw');

/** A bamboo stem of the grove, with a leafy branch at each `[y, side]`. */
function stem(parent, x, top, width, branches) {
  const g = el('g', {}, parent);
  box(g, x - width / 2, top, width, GROUND - top, 3, STEM, 'bamboo stem');
  for (let y = top + 32; y < GROUND - 10; y += 38) {
    box(g, x - width / 2 - 1.5, y, width + 3, 4, 2, STEM_DARK, 'stem joint');
  }
  for (const [y, side] of branches) {
    const tip = x + side * 15;
    line(g, `M${x} ${y}L${tip} ${y - 9}`, STEM_DARK, 2.6, 'twig');
    for (const [turn, tone] of [
      [-34, STEM],
      [8, STEM_DARK],
      [46, STEM],
    ]) {
      leafAt(g, tip, y - 9, side > 0 ? turn : 180 - turn, 1, tone);
    }
  }
}

/** A few spare shoots leaning behind her. */
function pile(parent, x, turns) {
  for (const turn of turns) {
    place(make(parent, 'shoot'), x, GROUND - 12, turn, 0.85);
  }
}

/**
 * A panda sitting up, looking left. 0,0 is on the ground under it. The arms
 * are drawn from pose to pose, and the shoot goes between its face and muzzle,
 * so the end it's chewing is out of sight.
 */
function panda(r, { x, s, flip }) {
  const g = el('g', {}, r.back);
  const body = el('g', {}, g);
  shape(
    body,
    'M-37-3C-48-40-36-92 0-94C37-92 50-40 42-3C22 4-18 4-37-3Z',
    FUR,
    'panda body',
  );
  shape(
    body,
    'M42-3C50-40 40-80 14-92C28-66 30-24 8 1C22 2 34 0 42-3Z',
    FUR_SHADE,
    'panda shade',
  );
  shape(
    body,
    'M-37-54C-37-80-20-96 0-97C22-96 40-80 42-52C24-62-16-64-37-54Z',
    COAL,
    'panda shoulders',
  );
  const far = line(g, 'M0 0', COAL, 19, 'panda arm');
  const farPaw = oval(g, 0, 0, 9.5, 9, COAL_DARK, 'panda paw');
  const offered = make(g, 'shoot');
  place(offered, 0, 0, 0, 1, 1, 0);

  const head = el('g', {}, g);
  for (const [ex, ey] of [
    [-28, -140],
    [19, -142],
  ]) {
    oval(head, ex, ey, 11, 11, COAL, 'panda ear');
    oval(head, ex, ey + 1.5, 5.5, 5.5, COAL_DARK, 'inside the ear');
  }
  shape(
    head,
    'M-42-110C-42-134-24-146-4-146C18-146 33-132 33-111C33-93 16-84-5-84C-26-84-42-92-42-110Z',
    FUR,
    'panda head',
  );
  const eyes = [
    [-24, -117, 24],
    [5, -117, -28],
  ].map(([ex, ey, turn]) => {
    const patch = el(
      'g',
      { transform: `translate(${ex} ${ey}) rotate(${turn})` },
      head,
    );
    oval(patch, 0, 0, 7.6, 10.4, COAL_DARK, 'eye patch');
    const eye = el('g', {}, head);
    const white = oval(eye, 0, 0, 3, 3, INK.white, 'eye');
    const pupil = oval(eye, 0, 0, 1.6, 1.6, '#14141f', 'pupil');
    return { eye, white, pupil, at: [ex, ey - 1] };
  });
  const chin = oval(head, -11, -96, 11, 7, INK.white, 'panda chin');
  const gasp = oval(head, -11, -94, 6, 7, '#3a1c26', 'open mouth');
  const shoot = make(g, 'shoot');
  const eat = edible(r, shoot);
  const muzzle = el('g', {}, g);
  oval(muzzle, -11, -104, 14.5, 9.5, INK.white, 'panda muzzle');
  shape(
    muzzle,
    'M-18-110C-17-114-6-114-5-110C-6-105-9-103-11.5-103C-14-103-17-105-18-110Z',
    '#1d1d2b',
    'panda nose',
  );
  const near = line(g, 'M0 0', COAL, 19, 'panda arm');
  const nearPaw = oval(g, 0, 0, 9.5, 9, COAL_DARK, 'panda paw');

  // The legs stick out in front, soles up.
  for (const [hip, foot, turn] of [
    [-20, -50, -12],
    [26, 46, 14],
  ]) {
    line(g, `M${hip}-15L${foot * 0.82}-13`, COAL, 25, 'panda leg');
    const sole = el(
      'g',
      { transform: `translate(${foot} -15.5) rotate(${turn})` },
      g,
    );
    oval(sole, 0, 0, 13, 15.5, COAL_DARK, 'panda foot');
    oval(sole, 0, 4, 6.5, 5.5, PAD, 'foot pad');
    for (const tx of [-6.5, 0, 6.5]) {
      oval(sole, tx, -6 + Math.abs(tx) * 0.35, 2.3, 2.6, PAD, 'toe');
    }
  }

  const arm = (path, paw, [sx, sy], [px, py], bend) => {
    const ex = lerp(sx, px, 0.5) + bend[0];
    const ey = lerp(sy, py, 0.5) + bend[1];
    path.setAttribute(
      'd',
      `M${sx} ${sy}Q${ex.toFixed(1)} ${ey.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`,
    );
    paw.setAttribute('cx', px.toFixed(1));
    paw.setAttribute('cy', py.toFixed(1));
  };

  return {
    offered,
    /** From the stage to the panda's own units. */
    local: ([px, py]) => [(px - x) / (s * flip), (py - GROUND) / s],
    /** Where something in its mouth is, for a head turned by `turn`. */
    mouth(turn) {
      const a = turn * RAD;
      const dx = FACE[0] - NECK[0];
      const dy = FACE[1] - NECK[1];
      return [
        NECK[0] + dx * Math.cos(a) - dy * Math.sin(a),
        NECK[1] + dx * Math.sin(a) + dy * Math.cos(a),
      ];
    },
    pose({ hop, squash, turn, chew, open, wide, blink, look, food, paws }) {
      g.setAttribute(
        'transform',
        `translate(${x} ${(GROUND - hop).toFixed(2)}) scale(${(s * flip * (1 + 0.05 * squash)).toFixed(4)} ${(s * (1 - 0.07 * squash)).toFixed(4)})`,
      );
      const tilt = `rotate(${turn.toFixed(2)} ${NECK})`;
      head.setAttribute('transform', tilt);
      muzzle.setAttribute('transform', tilt);
      chin.setAttribute('cy', (-96 + 4 * chew + 7 * open).toFixed(2));
      gasp.style.opacity = open > 0.05 ? 1 : 0;
      gasp.setAttribute('ry', (8 * open).toFixed(2));
      for (const { eye, white, pupil, at } of eyes) {
        const [ex, ey] = at;
        eye.setAttribute(
          'transform',
          `translate(${ex} ${ey}) scale(1 ${Math.max(0.12, 1 - blink)})`,
        );
        const size = 3 + 2.4 * wide;
        white.setAttribute('rx', size);
        white.setAttribute('ry', size);
        pupil.setAttribute('cx', (look[0] * (1 + 1.4 * wide)).toFixed(2));
        pupil.setAttribute('cy', (look[1] * (1 + 1.4 * wide)).toFixed(2));
      }
      place(shoot, ...food.at, food.r, food.s ?? 1, undefined, food.on ? 1 : 0);
      eat(food.eaten);
      arm(far, farPaw, [-27, -74], paws.far, [-7, 8]);
      arm(near, nearPaw, [32, -72], paws.near, [11, 11]);
    },
  };
}

/** The baby, flat out on its straw with its head to the left. */
function cub(r) {
  const [x, y] = BABY;
  const bed = el('g', {}, r.front);
  shape(
    bed,
    `M${x - 43} ${GROUND + 2}C${x - 36} ${GROUND - 9} ${x + 34} ${GROUND - 10} ${x + 42} ${GROUND + 2}Z`,
    STRAW_DARK,
    'straw bed',
  );
  for (let i = 0; i < 13; i++) {
    const sx = x - 39 + i * 6.3;
    const up = 5 + ((i * 7) % 5);
    line(
      bed,
      `M${sx} ${GROUND + 1}L${sx + (i % 2 ? 9 : -7)} ${GROUND - up}`,
      STRAW,
      2.2,
      'straw',
    );
  }
  const g = el('g', {}, r.front);
  oval(g, 25, -5, 7, 5, COAL, 'baby back leg');
  const back = el('g', {}, g);
  shape(
    back,
    'M-12-1C-13-15-3-22 9-22C23-22 31-13 30-1C18 2-2 2-12-1Z',
    FUR,
    'baby body',
  );
  shape(
    back,
    'M-13-1C-14-15-6-21 3-22C7-15 7-7 3-0C-2 1-9 1-13-1Z',
    COAL,
    'baby shoulders',
  );
  line(g, 'M-6-5L-13 0', COAL, 8, 'baby front leg');
  const head = el('g', {}, g);
  for (const [ex, ey] of [
    [-25, -21],
    [-9, -23],
  ]) {
    oval(head, ex, ey, 4.8, 4.8, COAL, 'baby ear');
  }
  shape(
    head,
    'M-33-9C-33-19-25-24-17-24C-8-24-2-18-2-10C-2-2-9 1-18 1C-27 1-33-2-33-9Z',
    FUR,
    'baby head',
  );
  for (const [ex, ey, turn] of [
    [-25, -11, 28],
    [-12, -11, -28],
  ]) {
    oval(
      el('g', { transform: `translate(${ex} ${ey}) rotate(${turn})` }, head),
      0,
      0,
      3.6,
      4.8,
      COAL_DARK,
      'baby eye patch',
    );
    line(
      head,
      `M${ex - 2} ${ey}Q${ex} ${ey + 1.8} ${ex + 2} ${ey}`,
      FUR,
      1.2,
      'closed eye',
    );
  }
  const mouth = oval(head, -20, -1.5, 3, 3, '#3a1c26', 'baby mouth');
  oval(head, -19.5, -6.5, 2.8, 2, '#1d1d2b', 'baby nose');
  return (t) => {
    // Two short breaths in, each lifting its head higher, then it all comes out.
    const inhale = k(t, [
      [SNEEZE - 1.1, 0],
      [SNEEZE - 0.8, 0.45, 'out'],
      [SNEEZE - 0.55, 0.35],
      [SNEEZE - 0.12, 1, 'out'],
      [SNEEZE, 0, 'in'],
    ]);
    const burst = k(t, [
      [SNEEZE - 0.05, 0],
      [SNEEZE + 0.04, 1, 'out'],
      [SNEEZE + 0.22, 1],
      [SNEEZE + 0.65, 0],
    ]);
    const hop = 11 * bump(t, SNEEZE - 0.02, SNEEZE + 0.3);
    const breath =
      0.5 - 0.5 * Math.cos((2 * Math.PI * t) / (LEN / 4)) + 1.4 * inhale;
    g.setAttribute(
      'transform',
      `translate(${x} ${(y - hop).toFixed(2)}) scale(${BABY_SIZE})`,
    );
    back.setAttribute(
      'transform',
      `scale(${(1 + 0.09 * burst).toFixed(4)} ${(1 + 0.055 * breath - 0.1 * burst).toFixed(4)})`,
    );
    head.setAttribute(
      'transform',
      `translate(${(-4 * burst + 2 * inhale).toFixed(2)} ${(-7 * inhale).toFixed(2)}) rotate(${(26 * inhale - 16 * burst).toFixed(2)} -6 -8)`,
    );
    mouth.setAttribute('ry', (3.4 * inhale + 4 * burst).toFixed(2));
  };
}

// ---------- moving ----------
/** Time since she took the shoot, carried over the end of the loop. */
const sinceGrab = (t) => (t < GRAB ? t + LEN : t);
const bites = (t) =>
  mouthfuls(sinceGrab(t), BITES.from, BITES.every, BITES.count);
/** 0 to 1 while everybody holds still and stares at the baby. */
const staring = (t, from = SCARE) =>
  k(t, [
    [from, 0],
    [from + 0.1, 1, 'out'],
    [CALM - 0.35, 1],
    [CALM + 0.1, 0],
  ]);

function body(t) {
  const lv = k(t, [
    [GRAB - 0.95, 0],
    [GRAB - 0.15, 0.93],
    [GRAB + 0.1, 0.93],
    [UP, 0],
  ]);
  const jaw = k(t, [
    [GRAB - 0.5, 0],
    [GRAB - 0.15, 24],
    [GRAB - 0.05, 24],
    [GRAB + 0.03, 4, 'in'],
    [BITES.from, 4],
    [BITES.from + 0.01, 0],
  ]);
  const bite = bites(t);
  // Straight up with all four legs out, a hard landing, then not a muscle.
  const air = clamp((t - SCARE - 0.05) / 0.56);
  const up = Math.sin(Math.PI * air);
  const land = bump(t, SCARE + 0.6, SCARE + 0.84);
  const crouch = bump(t, SCARE - 0.05, SCARE + 0.08);
  const stare = staring(t);
  const shiver = stare * clamp((t - SCARE - 0.8) * 4) * Math.sin(t * 46) * 0.55;
  const drop = k(t, [
    [SCARE, 0],
    [SCARE + 0.07, 34, 'out'],
    [SCARE + 0.75, 30],
    [SCARE + 1.3, 7],
    [CALM - 0.3, 7],
    [CALM, 0],
  ]);
  return add(STANDING, lean(lv), {
    root: {
      y: -38 * up,
      r: -5 * up,
      sx: 1 + 0.06 * land - 0.03 * up,
      sy: 1 - 0.09 * land - 0.05 * crouch + 0.05 * up,
    },
    neck: { r: -11 * stare + shiver + 5 * land },
    // Her chin tucks in, so she's looking down at it.
    n2: { r: 7 * stare * (1 - up) },
    h: { r: bite.nod - 6 * up + 31 * stare * (1 - up) },
    j: { r: jaw + bite.jaw + drop, x: bite.x },
    e: {
      r:
        -30 * up +
        10 * stare -
        12 * bump(t, GRAB, GRAB + 0.35) -
        14 * bump(t, 2, 2.35),
    },
    t: {
      r:
        (8 + 9 * Math.sin((2 * Math.PI * t * 5) / LEN)) * (1 - stare) +
        46 * up +
        24 * stare,
    },
    fl: { r: -20 * up },
    ffl: { r: -14 * up },
    hl: { r: 24 * up },
    fhl: { r: 16 * up },
  });
}

/** What both pandas do: jump a little after her, stare, blink, carry on. */
function pandaBody(t, late, amp) {
  const from = SCARE + late;
  const stare = staring(t, from);
  const u = clamp((t - from) / 0.42);
  return {
    stare,
    fling: k(t, [
      [from, 0],
      [from + 0.12, 1, 'out'],
      [from + 0.45, 1],
      [from + 0.85, 0],
    ]),
    hop: amp * Math.sin(Math.PI * u),
    squash: bump(t, from + 0.4, from + 0.66),
    open: k(t, [
      [from, 0],
      [from + 0.08, 1, 'out'],
      [from + 0.7, 0.85],
      [CALM - 0.7, 0.45],
      [CALM - 0.3, 0],
    ]),
    wide: stare,
    blink:
      bump(t, 1.5 + late * 4, 1.7 + late * 4) +
      bump(t, CALM - 0.75 + late, CALM - 0.55 + late) +
      bump(t, CALM - 0.4 + late, CALM - 0.2 + late),
    look: [-1.1 * (0.4 + 0.6 * stare), 0.5 + 0.9 * stare],
  };
}

const mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const smooth = (u) => u * u * (3 - 2 * u);

scene({
  id: 'pandas',
  title: 'The sneezing baby panda',
  text: 'She’s eating bamboo with two pandas while a baby panda sleeps on its straw. It sneezes, all three leap into the air, and her bamboo lands in the other panda’s paws. They stare at the baby, still asleep, until its mother passes her another shoot.',
  len: LEN,
  still: 4.42,
  init(r) {
    stem(r.back, -52, -34, 9, [
      [28, 1],
      [96, 1],
    ]);
    stem(r.back, -28, 14, 7, [[44, 1]]);
    stem(r.back, 262, -8, 7, [[26, -1]]);
    stem(r.back, 342, -44, 10, [
      [4, -1],
      [84, -1],
    ]);
    stem(r.back, 318, 2, 8, [[40, -1]]);
    pile(r.back, MOTHER.x - 34, [-142, -124]);
    pile(r.back, MOTHER.x + 28, [-76, -58]);
    r.mother = panda(r, MOTHER);
    r.friend = panda(r, FRIEND);
    // Hers flies behind her head and in front of the panda that catches it.
    r.thrown = make(r.back, 'shoot');
    edible(r, r.thrown)(EATEN);
    r.cub = cub(r);
    r.z = [0, 1].map(() => text(r.front, 0, 0, 16, 'z'));
    r.straws = Array.from({ length: 7 }, () => make(r.front, 'straw'));
    r.spray = Array.from({ length: 6 }, () => make(r.front, 'puff'));

    r.mine = attach(r, 'shoot', 'h', { at: [178, 38], layer: 'mid' });
    r.eat = edible(r, r.mine.g);

    // The mother holds hers out exactly where her mouth will close on it.
    const pose = body(GRAB);
    r.offer = world(worlds(pose), pose, 'h', ...r.mine.at);
    const lost = body(SCARE);
    r.from = world(worlds(lost), lost, 'h', ...r.mine.at);
  },
  pose(t, r) {
    const p = body(t);
    const W = worlds(p);
    const TAKEN = 62;
    r.mine.opacity = t >= GRAB || t < SCARE ? 1 : 0;
    r.mine.r =
      k(sinceGrab(t), [
        [GRAB + 0.1, TAKEN],
        [UP, 14],
      ]) -
      turnOf(W, 'h') +
      1.5 * bites(t).jaw * 0.3;
    r.eat(bites(t).eaten * EATEN);
    sync(r, p);
    r.cub(t);

    // ---- the mother: her near paw feeds her, her far one passes the shoot on
    const m = pandaBody(t, 0.05, 20);
    const HER = { from: 0.2, to: SNEEZE - 0.4, again: 9.4 };
    const chewM =
      chewing(t, 0.1, SNEEZE - 0.3, 1.7, 1).r +
      chewing(t, HER.again + 0.35, LEN, 1.7, 1).r;
    const turnM =
      -9 * m.fling -
      7 * m.stare +
      2.5 * chewM -
      8 * bump(t, GRAB - 1.1, GRAB + 0.7) +
      4 * bump(t, CALM + 0.9, HER.again);
    const mouthM = r.mother.mouth(turnM);
    // Her own shoot: she finishes it once she's calm, then reaches for another.
    const eatenM =
      t >= HER.again
        ? 0
        : 34 * clamp((t - HER.from) / (HER.to - HER.from)) +
          54 * clamp((t - CALM - 0.1) / 1.6);
    const reach =
      k(t, [
        [HER.again - 0.6, 0],
        [HER.again - 0.1, 1],
        [HER.again + 0.05, 1],
        [HER.again + 0.6, 0],
      ]) || 0;
    const holdR = 34 + 26 * m.fling + 20 * reach;
    const grip = Math.min(27, Math.max(15, SHOOT - 14 - eatenM));
    const feeding = [
      mouthM[0] + grip * Math.cos(holdR * RAD),
      mouthM[1] + grip * Math.sin(holdR * RAD),
    ];
    // Startled, the shoot comes out of her mouth but stays in her fist.
    const scaredPaw = [34, -112];
    const down = mix([21, -70], scaredPaw, m.fling);
    const out = Math.max(m.fling, smooth(clamp(m.stare)));
    const nearM = mix(mix(feeding, down, out), [50, -22], reach);
    const foodM = [
      nearM[0] - grip * Math.cos(holdR * RAD),
      nearM[1] - grip * Math.sin(holdR * RAD),
    ];
    const offer = r.mother.local(r.offer);
    const HOLD = 54;
    const offerPaw = [
      offer[0] + HOLD * Math.cos(TAKEN * RAD),
      offer[1] + HOLD * Math.sin(TAKEN * RAD),
    ];
    const restM = [-33, -36];
    const dipM = [-44, -36];
    const farM = mix(
      mix(
        mix(
          restM,
          dipM,
          k(t, [
            [CALM - 0.1, 0],
            [CALM + 0.3, 1],
          ]),
        ),
        offerPaw,
        k(t, [
          [CALM + 0.4, 0],
          [GRAB - 0.35, 1],
        ]),
      ),
      restM,
      k(t, [
        [GRAB + 0.12, 0],
        [GRAB + 0.7, 1],
      ]),
    );
    const armM = mix(farM, [-52, -104], m.fling);
    const showing = t >= CALM + 0.3 && t < GRAB;
    const raised = k(t, [
      [CALM + 0.4, 0],
      [GRAB - 0.35, 1],
    ]);
    const offerR = lerp(148, TAKEN, raised);
    place(
      r.mother.offered,
      armM[0] - HOLD * Math.cos(offerR * RAD),
      armM[1] - HOLD * Math.sin(offerR * RAD),
      offerR,
      1,
      undefined,
      showing ? 1 : 0,
    );
    r.mother.pose({
      ...m,
      turn: turnM,
      chew: chewM,
      food: {
        at: foodM,
        r: holdR,
        eaten: eatenM,
        on: eatenM < SHOOT + INSIDE && !(t > CALM + 1.7 && t < HER.again),
      },
      paws: { near: nearM, far: armM },
    });

    // ---- the other panda: out of bamboo, until hers drops in
    const f = pandaBody(t, 0.09, 24);
    const since = t < CATCH ? t + LEN : t;
    const START = CALM + 0.2;
    const DONE = LEN + SNEEZE - 0.9;
    const chewF = chewing(since, START, DONE + 0.6, 1.55, 1).r;
    const caught = bump(t, CATCH, CATCH + 0.3);
    const turnF = -8 * f.fling - 6 * f.stare + 2.5 * chewF + 5 * caught;
    const mouthF = r.friend.mouth(turnF);
    const lifted = k(since, [
      [CALM - 0.4, 0],
      [START, 1],
    ]);
    const LAP_TURN = -8;
    const lap = [6, -52 + 5 * caught];
    const eatenF =
      EATEN +
      (SHOOT - EATEN + INSIDE) * clamp((since - START) / (DONE - START));
    const holdF = lerp(LAP_TURN, 34, lifted);
    const gripF = Math.min(24, Math.max(15, SHOOT - 12 - eatenF));
    const fed = [
      mouthF[0] + gripF * Math.cos(holdF * RAD),
      mouthF[1] + gripF * Math.sin(holdF * RAD),
    ];
    const empty = clamp((since - DONE - 0.2) / 0.5);
    const paw = mix(mix(lap, fed, smooth(lifted)), lap, smooth(empty));
    const pawF = mix(
      t < CATCH ? mix(paw, lap, clamp((t - SCARE) / 0.1)) : paw,
      [40, -112],
      f.fling,
    );
    r.friend.pose({
      ...f,
      turn: turnF,
      chew: chewF,
      food: {
        at: [
          pawF[0] - gripF * Math.cos(holdF * RAD),
          pawF[1] - gripF * Math.sin(holdF * RAD),
        ],
        r: holdF,
        eaten: eatenF,
        on: (t >= CATCH || t < DONE - LEN) && eatenF < SHOOT + INSIDE - 1,
      },
      paws: { near: pawF, far: mix([-20, -46], [-50, -106], f.fling) },
    });

    // Hers goes up over her back, turning, and comes down in its paws.
    const u = (t - SCARE) / (CATCH - SCARE);
    const land = [
      FRIEND.x - FRIEND.s * (6 - 24 * Math.cos(LAP_TURN * RAD)),
      GROUND + FRIEND.s * (-52 - 24 * Math.sin(LAP_TURN * RAD)),
    ];
    place(
      r.thrown,
      lerp(r.from[0], land[0], u),
      lerp(r.from[1], land[1], u) - 4 * 118 * u * (1 - u),
      lerp(14, -LAP_TURN - 540, u),
      lerp(1, FRIEND.s, clamp(u)),
      undefined,
      t >= SCARE && t < CATCH ? 1 : 0,
    );

    // Asleep before it, and asleep again straight after.
    r.z.forEach((z, i) => {
      const v = mod(t / 2.2 + i / 2, 1);
      const on = win(t, SNEEZE - 1.3, SNEEZE + 0.8) ? 0 : 1;
      const [bx, by] = [BABY[0] - 24 + 13 * v + i * 3, BABY[1] - 34 - 32 * v];
      z.setAttribute(
        'transform',
        `translate(${bx.toFixed(1)} ${by.toFixed(1)}) scale(${(0.75 + 0.5 * v).toFixed(3)})`,
      );
      z.style.opacity = on * Math.sin(Math.PI * v) * 0.9;
    });

    // The sneeze itself, and the straw it blows about.
    r.spray.forEach((puff, i) => {
      const v = (t - SNEEZE - 0.02 * i) / (0.55 + 0.06 * i);
      const on = clamp(v);
      const far = on * (2 - on);
      place(
        puff,
        BABY[0] - 42 - (28 + 12 * (i % 3)) * far,
        BABY[1] - 8 - (i - 1.5) * 11 * far,
        0,
        0.36 + 0.8 * on,
        undefined,
        v > 0 && v < 1 ? 0.95 * (1 - on * on) : 0,
      );
    });
    r.straws.forEach((straw, i) => {
      const v = (t - SNEEZE - 0.01 * i) / 0.8;
      const on = clamp(v);
      place(
        straw,
        BABY[0] - 26 + i * 8 + (i - 4) * 9 * on,
        GROUND - 4 - (34 + ((i * 11) % 20)) * 4 * on * (1 - on),
        mod(i * 47, 180) + 260 * on,
        0.9,
        undefined,
        v > 0 && v < 1 ? 1 : 0,
      );
    });
    return p;
  },
});
