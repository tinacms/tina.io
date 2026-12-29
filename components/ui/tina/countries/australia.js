// Australia: in a bush hat, with a koala hugging her neck, she leans over and they both eat gum leaves.
import {
  add,
  attach,
  bump,
  chewing,
  clamp,
  DRAW,
  EARS_IN,
  el,
  hatEars,
  INK,
  k,
  lean,
  lerp,
  line,
  make,
  mouthAt,
  oval,
  place,
  pop,
  STANDING,
  scene,
  shape,
  sync,
  transformAt,
  turnOf,
  world,
  worlds,
} from './shared';

const FUR = '#9aa7bb';
const FUR_DARK = '#76849b';
const FUR_LIGHT = '#e6ebf3';

DRAW.bushHat = (g) => {
  // origin at the middle of the band
  shape(
    g,
    'M-17 1C-20-20-13-27-5-26C-1-22 4-22 8-26C16-27 21-17 18 1Z',
    '#b98245',
    'hat crown',
  );
  shape(g, 'M-17.4-6C-6-2 8-2 18.6-6L18 2L-17 2Z', INK.dark, 'hat band');
  shape(
    g,
    'M-41-7C-34 1-20-1 0-1C20-1 35 1 43-7C42 5 26 9 0 9C-26 9-40 5-41-7Z',
    '#a26c33',
    'hat brim',
  );
  shape(
    g,
    'M-41-7C-34 1-20-1 0-1C20-1 35 1 43-7C36 4 22 3 0 3C-22 3-34 4-41-7Z',
    '#cf9857',
    'top of the brim',
  );
};
const leafPath = 'M0 0C9-5 14-20 6-36C-4-24-7-10 0 0Z';
DRAW.gumSprig = (g) => {
  // a bunch of gum leaves held by the stalk at 0,0, hanging along +x
  line(g, 'M-4 0L22 0', INK.brown, 3, 'stalk');
  for (const [x, turn, size, tone] of [
    [2, 122, 0.8, INK.greenDark],
    [8, 60, 0.85, INK.greenDark],
    [12, 112, 1, INK.green],
    [16, 74, 1, INK.green],
    [21, 92, 1.1, '#62c489'],
  ]) {
    shape(
      el(
        'g',
        { transform: `translate(${x} 0) rotate(${turn}) scale(${size})` },
        g,
      ),
      leafPath,
      tone,
      'gum leaf',
    );
  }
};
DRAW.koalaBody = (g) => {
  // sits on her shoulders behind the neck, origin at its seat, facing her head
  shape(
    g,
    'M-20-2C-27-22-21-44-4-46C12-46 18-28 15-10C13 3-14 6-20-2Z',
    FUR,
    'koala body',
  );
  shape(
    g,
    'M-20-2C-24-14-23-24-20-32C-13-18-6-8 4 1C-6 4-17 3-20-2Z',
    FUR_DARK,
    'koala back',
  );
};
DRAW.koalaHead = (g) => {
  // origin at the neck; it turns by itself
  for (const [x, y] of [
    [-15, -27],
    [17, -29],
  ]) {
    oval(g, x, y, 10.5, 10.5, FUR, 'koala ear');
    oval(g, x, y + 0.5, 6.4, 6.4, FUR_LIGHT, 'koala ear fluff');
  }
  shape(
    g,
    'M-19-14C-20-30-9-36 2-36C14-36 23-29 22-14C21-1 11 5 2 5C-9 5-18-1-19-14Z',
    FUR,
    'koala head',
  );
  shape(
    g,
    'M-6 2C-4-4 13-5 18-1C14 4 8 5 2 5C-1 5-4 4-6 2Z',
    FUR_LIGHT,
    'koala chin',
  );
  shape(
    g,
    'M4-21C9-23 14-20 14-13C14-6 11-4 8.5-4C5-4 3-8 3-13C3-17 3-20 4-21Z',
    INK.black,
    'koala nose',
  );
  oval(g, -4, -17, 2.5, 2.9, INK.black, 'koala eye');
  oval(g, 18, -18, 2.1, 2.7, INK.black, 'koala eye');
  g.jaw = line(g, 'M4 0C7 2 10 2 13 0', INK.black, 1.8, 'koala mouth');
};

const BITE = 1.6;
const PLUCK = 2.1;
const UP = 3.3;
const DONE = 6.6;
const LEAN = 0.92;
/** The koala's seat, and its shoulder and hug, on the `neck` bone. */
const SEAT = [119, 111];
const SHOULDER = [125, 84];
const HUG = [163, 92];

function body(t) {
  const lv = k(t, [
    [0.5, 0],
    [1.35, LEAN],
    [UP - 0.3, LEAN],
    [UP + 0.7, 0],
  ]);
  const jaw = k(t, [
    [1, 0],
    [1.35, 24],
    [1.48, 24],
    [BITE, 2, 'in'],
    [UP + 0.6, 2],
    [UP + 0.7, 0],
  ]);
  const chew = chewing(t, UP + 0.6, DONE, 1.7, 13);
  const tug = 7 * bump(t, BITE, BITE + 0.4);
  const munch = t > BITE + 0.4 && t < UP - 0.3 ? 1 : 0;
  const nibble = munch * (0.5 - 0.5 * Math.cos((t - BITE - 0.4) * 11)) * 9;
  return add(STANDING, lean(lv), EARS_IN, {
    neck: { r: -tug },
    h: { r: chew.nod - 5 * bump(t, DONE, DONE + 0.8) },
    j: { r: jaw + chew.r + nibble, x: chew.x },
    t: { r: 8 + 9 * Math.sin((2 * Math.PI * t) / 2) },
  });
}

scene({
  id: 'koala',
  title: 'Gum leaves for two',
  text: 'In a bush hat with a koala hugging her neck, she leans over to a gum tree. She takes a mouthful of leaves, the koala picks some too, and they chew together.',
  len: 8,
  still: 2.9,
  init(r) {
    // The two sprigs wait where her mouth and the koala's paw will reach.
    r.mine = attach(r, 'gumSprig', 'h', { at: [178, 38], layer: 'mid' });
    const pose = body(BITE);
    r.mine.r = 62 - turnOf(worlds(pose), 'h');
    const low = mouthAt(worlds(pose), pose);
    const W = worlds(body(PLUCK));
    const shoulder = world(W, body(PLUCK), 'neck', ...SHOULDER);
    r.high = [shoulder[0] + 47, shoulder[1] - 34];

    const trunk = 332;
    shape(
      r.back,
      `M${trunk - 11} 262C${trunk - 5} 190 ${trunk + 3} 110 ${trunk - 6}-44L${trunk + 16}-46C${trunk + 21} 70 ${trunk + 16} 180 ${trunk + 24} 262Z`,
      INK.cream,
      'gum trunk',
    );
    for (const [x, y, h] of [
      [2, 30, 44],
      [9, 96, 52],
      [1, 160, 40],
    ]) {
      line(
        r.back,
        `M${trunk + x} ${y}C${trunk + x + 5} ${y + h / 3} ${trunk + x - 2} ${y + h / 2} ${trunk + x + 3} ${y + h}`,
        '#d9b98a',
        4,
        'peeling bark',
      );
    }
    const [lx, ly] = low;
    const [ux, uy] = r.high;
    line(
      r.back,
      `M${trunk + 2} ${ly - 62}C${trunk - 30} ${ly - 58} ${lx + 24} ${ly - 36} ${lx - 3} ${ly - 4}`,
      INK.cream,
      7,
      'low branch',
    );
    line(
      r.back,
      `M${trunk + 2} ${uy - 26}C${trunk - 50} ${uy - 38} ${ux + 32} ${uy - 26} ${ux} ${uy - 3}`,
      INK.cream,
      7,
      'high branch',
    );
    for (const [x, y, turn, size] of [
      [trunk - 34, ly - 53, 100, 1],
      [trunk - 58, ly - 40, 84, 0.9],
      [trunk - 40, uy - 32, 96, 1],
      [trunk - 76, uy - 28, 82, 0.9],
      [trunk + 14, 6, 66, 1.05],
      [trunk - 4, 2, 118, 1.05],
    ]) {
      place(make(r.back, 'gumSprig'), x, y, turn, size);
    }
    r.waiting = make(r.back, 'gumSprig');
    r.waitingAt = transformAt(pose, r.mine);
    r.waitingHigh = make(r.back, 'gumSprig');
    attach(r, 'koalaBody', 'neck', { at: SEAT, r: 6 });
    r.arms = el('g', {}, r.g);
    r.leg = line(r.arms, 'M0 0', FUR, 13, 'koala leg');
    r.foot = oval(r.arms, 0, 0, 7, 6, FUR_DARK, 'koala foot');
    r.head = attach(r, 'koalaHead', 'neck', { at: [127, 72] });
    r.lunch = make(r.arms, 'gumSprig');
    r.arm = line(r.arms, 'M0 0', FUR, 11, 'koala arm');
    r.paw = oval(r.arms, 0, 0, 6.6, 6, FUR_DARK, 'koala paw');
    attach(r, 'bushHat', 'h', { at: [152, 14], r: -5 });
    r.ears = hatEars(
      r,
      [
        [133, 6, -30],
        [172, 3, 28],
      ],
      0.95,
    );
  },
  pose(t, r) {
    const p = body(t);
    const W = worlds(p);
    const chew = chewing(t, UP + 0.6, DONE, 1.7, 1);
    const mine = clamp((t - UP - 0.7) / (DONE - UP - 0.9));
    r.mine.opacity = t >= BITE && mine < 1 ? 1 : 0;
    r.mine.r =
      k(t, [
        [BITE, 62],
        [UP + 0.7, 38],
      ]) - turnOf(W, 'h');
    r.mine.s = 1 - 0.75 * mine;
    r.ears.forEach((ear, i) => {
      ear.r =
        ear.rest + (i ? 1 : -1) * 10 * bump(t, BITE, BITE + 0.4) + 5 * chew.r;
    });

    // The koala watches, reaches for a sprig of its own, then eats.
    const munch = t > PLUCK + 0.7 && t < DONE + 0.3;
    const bite = munch ? 0.5 - 0.5 * Math.cos((t - PLUCK) * 10.5) : 0;
    r.head.r =
      -turnOf(W, 'neck') * 0.75 +
      k(t, [
        [0, 4],
        [PLUCK - 0.3, 4],
        [PLUCK, -8],
        [PLUCK + 0.7, 6],
        [7.4, 4],
      ]) +
      4 * bite;
    r.head.g.jaw.setAttribute(
      'd',
      `M4 0C7 ${2 + 4 * bite} 10 ${2 + 4 * bite} 13 0`,
    );
    sync(r, p);

    // Its arm and leg wrap round the front of her neck, so they're drawn from pose to pose.
    const at = (x, y) => {
      const M = W.neck;
      return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
    };
    const hip = at(121, 104);
    const toe = at(154, 116);
    const knee = at(140, 120);
    r.leg.setAttribute('d', `M${hip}Q${knee} ${toe}`);
    r.foot.setAttribute('cx', toe[0]);
    r.foot.setAttribute('cy', toe[1]);
    const shoulder = at(...SHOULDER);
    const hug = at(...HUG);
    const a = r.head.r * (Math.PI / 180) + Math.atan2(W.neck[1], W.neck[0]);
    const neck = at(127, 72);
    const lips = [
      neck[0] + 12 * Math.cos(a) - 6 * Math.sin(a),
      neck[1] + 12 * Math.sin(a) + 6 * Math.cos(a),
    ];
    const reach =
      clamp((t - PLUCK + 0.4) / 0.4) * (1 - clamp((t - PLUCK - 0.1) / 0.5));
    const feed =
      clamp((t - PLUCK - 0.1) / 0.5) * (1 - clamp((t - DONE - 0.2) / 0.5));
    const ease = (u) => u * u * (3 - 2 * u);
    const paw = [0, 1].map(
      (i) =>
        hug[i] * (1 - ease(reach) - ease(feed)) +
        r.high[i] * ease(reach) +
        lips[i] * ease(feed),
    );
    const elbow = [
      lerp(shoulder[0], paw[0], 0.5) + 2,
      lerp(shoulder[1], paw[1], 0.5) + 9 * (1 + feed),
    ];
    r.arm.setAttribute('d', `M${shoulder}Q${elbow} ${paw}`);
    r.paw.setAttribute('cx', paw[0]);
    r.paw.setAttribute('cy', paw[1]);
    const left = 1 - clamp((t - PLUCK - 0.8) / (DONE - PLUCK - 0.8));
    place(
      r.lunch,
      paw[0],
      paw[1],
      lerp(84, -28, ease(feed)),
      0.72 * (0.25 + 0.75 * left),
      undefined,
      t >= PLUCK && left > 0 ? 1 : 0,
    );

    // New leaves grow while she looks away.
    const grown = (from) => pop((t - from) / 0.5);
    const low = t < BITE ? 1 : grown(6.9);
    r.waiting.setAttribute(
      'transform',
      `${r.waitingAt} scale(${low.toFixed(3)})`,
    );
    r.waiting.style.display = low > 0 ? '' : 'none';
    const high = t < PLUCK ? 1 : grown(7.2);
    place(
      r.waitingHigh,
      ...r.high,
      84,
      0.72 * high,
      undefined,
      high > 0 ? 1 : 0,
    );
    return p;
  },
});
