// India: the ball bounces up off the pitch and she drives it back over the bowler's head.
import {
  add,
  along,
  attach,
  box,
  bump,
  clamp,
  DRAW,
  GROUND,
  INK,
  k,
  lean,
  lerp,
  line,
  make,
  oval,
  place,
  STANDING,
  scene,
  shape,
  sync,
  trace,
  turnOf,
  world,
  worlds,
} from './shared';

DRAW.cricketBat = (g) => {
  // she grips the very end of the handle at 0,0, so nothing pokes out past her nose; the blade runs along +x
  box(g, -5, -3.4, 33, 6.8, 3.4, INK.blue, 'handle');
  for (const x of [4, 11, 18]) {
    line(g, `M${x}-3L${x + 3} 3`, INK.blueDark, 1.6, 'grip');
  }
  shape(
    g,
    'M22-4L34-10L108-10C113-10 114-6 114 0C114 6 113 10 108 10L34 10L22 4Z',
    '#f0d29c',
    'blade',
  );
  shape(
    g,
    'M34 10L38 3L110 3C113 3 113 10 108 10Z',
    '#d3a964',
    'back of the blade',
  );
  box(g, 60, -7, 22, 7, 2, INK.red, 'sticker');
};
DRAW.redBall = (g) => {
  oval(g, 0, 0, 11, 11, '#e02b2b', 'cricket ball');
  line(g, 'M-7.5-7C-3-2-3 2-7.5 7', INK.white, 1.8, 'seam');
  line(g, 'M-3.8-9.5C1-3 1 3-3.8 9.5', INK.white, 1.4, 'seam');
};
DRAW.wicket = (g) => {
  for (const x of [-15, 0, 15]) {
    box(g, x - 2.6, -84, 5.2, 84, 2.6, INK.bread, 'stump');
  }
  box(g, -17, -88, 16.5, 4.6, 2.3, INK.cream, 'bail');
  box(g, 0.5, -88, 16.5, 4.6, 2.3, INK.cream, 'bail');
};

const HIT = 1.9;
const BOWLED = 0.75;
const BOUNCE = 1.45;
/** The bat's angle at the hit, and how far down the blade the ball lands. */
const CONTACT = { angle: 48, along: 92, across: -21 };
const CROUCH = 0.66;

/** The bat swings down from behind her, through the ball, and up in front. */
const batAngle = (t) =>
  k(t, [
    [0, 104],
    [0.9, 104],
    [1.55, 176, 'io'],
    [1.68, 178],
    [HIT, CONTACT.angle, 'in'],
    [2.2, -34, 'out'],
    [3.6, -28],
    [4.5, 104],
  ]);
function body(t) {
  const lv = k(t, [
    [0, CROUCH * 0.85],
    [1.55, CROUCH],
    [HIT, CROUCH * 0.94],
    [2.4, 0],
    [3.6, 0],
    [4.5, CROUCH * 0.85],
  ]);
  // Her neck winds up with the bat and drives through the shot.
  const twist = k(t, [
    [0.9, 0],
    [1.6, -9],
    [HIT, 5, 'in'],
    [2.3, -8, 'out'],
    [3.6, -6],
    [4.5, 0],
  ]);
  const tap = t < 0.8 ? Math.abs(Math.sin(t * 8)) : 0;
  const stride = k(t, [
    [1.5, 0],
    [1.72, 1],
    [1.88, 0],
  ]);
  const joy = bump(t, 2.7, 3.1) + bump(t, 3.1, 3.5);
  return add(STANDING, lean(lv), {
    root: { y: -13 * joy },
    neck: { r: twist - 1.2 * tap },
    h: { r: twist * 0.6 },
    e: { r: -30 * bump(t, HIT, HIT + 0.5) - 18 * joy },
    t: { r: 10 + 22 * bump(t, HIT - 0.1, HIT + 0.5) + 12 * joy },
    ffl: { r: -26 * stride, y: -7 * stride },
    fflk: { r: 30 * stride },
    hl: { r: 6 * joy },
    fhl: { r: 4 * joy },
  });
}
const mouth = (t) => {
  const p = body(t);
  return world(worlds(p), p, 'h', 178, 38);
};
const batPoint = (t, length, across = 0) =>
  along(mouth(t), batAngle(t), length, across);

scene({
  id: 'cricket',
  title: 'Cricket drive',
  text: 'The ball bounces off the pitch. She swings the bat down from behind her, meets the ball on the rise and drives it up and away.',
  len: 5,
  still: 1.88,
  init(r) {
    box(r.back, -66, GROUND - 1, 432, 8, 4, '#c9a26a', 'pitch');
    box(r.back, 236, GROUND - 1, 5, 8, 0, INK.white, 'crease');
    place(make(r.back, 'wicket'), -38, GROUND);
    r.swoosh = line(r.back, 'M0 0', INK.water, 12, 'swing');
    r.bat = attach(r, 'cricketBat', 'h', { at: [178, 38], layer: 'mid' });
    r.trail = [0, 1, 2].map(() => make(r.front, 'redBall'));
    r.ball = make(r.front, 'redBall');
    r.dust = [0, 1, 2].map(() => oval(r.front, 0, 0, 6, 4, '#e3c597', 'dust'));
    r.flash = shape(
      r.front,
      'M0-26L5-8L22-15L10-1L26 6L8 7L6 25L-3 9L-18 17L-9 3L-26-3L-9-7L-15-21L-3-10Z',
      INK.yellow,
      'crack of the bat',
    );
    r.contact = batPoint(HIT, CONTACT.along, CONTACT.across);
  },
  pose(t, r) {
    const p = body(t);
    r.bat.r = batAngle(t) - turnOf(worlds(p), 'h');
    sync(r, p);

    const [cx, cy] = r.contact;
    const bounceX = cx + 62;
    const floor = GROUND - 12;
    const ball = (at) => {
      if (at < BOWLED) {
        return null;
      }
      if (at < BOUNCE) {
        // bowled: gravity pulls it down onto the pitch
        const u = (at - BOWLED) / (BOUNCE - BOWLED);
        return [lerp(384, bounceX, u), lerp(96, floor, u * u), 1];
      }
      if (at < HIT) {
        // slows as it climbs off the bounce, to meet the bat
        const u = (at - BOUNCE) / (HIT - BOUNCE);
        return [lerp(bounceX, cx, u), lerp(floor, cy, 1 - (1 - u) ** 2), 1];
      }
      // The bat drives it forward and up, and the ball was already rising off
      // the bounce, so it leaves steeper than the face alone would send it.
      const s = at - HIT;
      return s < 0.8
        ? [cx + 270 * s, cy - 560 * s + 260 * s * s, 1 - 0.55 * clamp(s / 0.8)]
        : null;
    };
    const show = (g, at, opacity) => {
      const b = ball(at);
      if (!b) {
        place(g, 0, 0, 0, 1, 1, 0);
        return;
      }
      const edge =
        at < HIT ? clamp((384 - b[0]) / 24) : clamp((HIT + 0.8 - at) / 0.15);
      place(
        g,
        b[0],
        b[1],
        (at < HIT ? -1 : 2) * at * 400,
        b[2],
        b[2],
        opacity * edge,
      );
    };
    show(r.ball, t, 1);
    r.trail.forEach((g, i) => {
      const at = t - 0.028 * (i + 1);
      show(g, at, t > HIT && at > HIT ? 0.4 - 0.11 * i : 0);
    });
    r.dust.forEach((puff, i) => {
      const u = (t - BOUNCE) / 0.4;
      puff.setAttribute('cx', bounceX + (i - 1) * 20 * u);
      puff.setAttribute('cy', GROUND - 4 - 12 * u);
      puff.style.opacity = u > 0 && u < 1 ? 0.8 * (1 - u) : 0;
    });

    const swinging = t > 1.68 && t < 2.3;
    r.swoosh.style.opacity = swinging ? 0.55 * clamp((2.3 - t) / 0.2) : 0;
    if (swinging) {
      const from = Math.max(1.68, t - 0.11);
      r.swoosh.setAttribute(
        'd',
        trace((u) => batPoint(lerp(from, t, u), 100)),
      );
    }
    const u = (t - HIT) / 0.2;
    place(
      r.flash,
      cx,
      cy,
      20 * u,
      0.7 + 0.5 * u,
      undefined,
      u >= 0 && u < 1 ? 1 - u * u : 0,
    );
    return p;
  },
});
