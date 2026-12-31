// The Netherlands: in clogs, she walks to a leaking dyke, plugs the hole with her nose, and walks back once it stops.
import { TinaLlama } from '../rig';
import {
  add,
  box,
  bump,
  clamp,
  DRAW,
  el,
  GROUND,
  INK,
  k,
  lean,
  lerp,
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
  shoes,
  sync,
  trace,
  uniqueId,
  worlds,
} from './shared';

const { stride, walked, walkTime } = TinaLlama;

DRAW.clog = (g) => {
  shape(
    g,
    'M-23-17C-18-13-2-13 4-17C9-12 17-12 23-15C28-17 31-22 32-25C39-13 36 4 24 4L-18 4C-27 3-26-10-23-17Z',
    INK.yellow,
    'clog',
  );
  shape(
    g,
    'M-24.6-4C-10 0 20 0 35-6C33 1 29 4 24 4L-18 4C-22 3.6-24 0-24.6-4Z',
    '#e0a51c',
    'clog sole',
  );
  shape(
    g,
    'M13-11C16-8 20-8 23-11C23-4 21-2 18-2C15-2 13-4 13-11Z',
    INK.red,
    'painted tulip',
  );
};
DRAW.windmill = (g) => {
  // origin at the foot; g.sails turns
  shape(g, 'M-20 0L-12-62L12-62L20 0Z', INK.snow, 'mill');
  shape(g, 'M-14-60C-12-76 12-76 14-60Z', INK.red, 'mill cap');
  box(g, -5, -17, 10, 17, 5, INK.brown, 'mill door');
  box(g, -4, -44, 8, 9, 2, INK.blueDark, 'mill window');
  const hub = el('g', { transform: 'translate(0 -63)' }, g);
  g.sails = el('g', {}, hub);
  for (let i = 0; i < 4; i++) {
    const sail = el('g', { transform: `rotate(${i * 90})` }, g.sails);
    line(sail, 'M0 0L0-50', INK.wood, 3, 'sail arm');
    box(sail, 1, -50, 12, 36, 1, INK.white, 'sail');
    line(
      sail,
      'M1-38L13-38M1-26L13-26M7-50L7-14',
      INK.shade,
      1.4,
      'sail lattice',
    );
  }
  oval(hub, 0, 0, 4, 4, INK.brown, 'hub');
};

const START = -66;
const SPAN = 104;
const WALK = walkTime(SPAN);
/** When each part of the story starts, in seconds. */
const AT = (() => {
  const go = 0.7;
  const arrive = go + WALK;
  const plug = arrive + 0.75;
  const pull = plug + 2.5;
  const turn = pull + 1.5;
  const home = turn + 0.35 + WALK;
  return {
    go,
    arrive,
    plug,
    pull,
    turn,
    back: turn + 0.35,
    home,
    end: home + 1.2,
  };
})();
const LEAN = 1.2;
/** Her nose shuts the hole just as it goes in. Water takes FALL seconds to reach the ground. */
const CUT = AT.plug - 0.07;
const FALL = 0.5;
/** The hole her nose goes into. */
const HOLE = { rx: 6.5, ry: 9 };

function body(t) {
  const returning = t >= AT.turn + 0.17;
  const facingBack = returning && t < AT.home + 0.35;
  const u = t < AT.turn ? t - AT.go : t - AT.back;
  const far = walked(clamp(u, 0, WALK), WALK);
  const x =
    START +
    (t < AT.go ? 0 : t < AT.turn ? far : t < AT.back ? SPAN : SPAN - far);
  const lv = k(t, [
    [AT.arrive - 0.05, 0],
    [AT.plug, LEAN],
    [AT.pull, LEAN],
    [AT.pull + 0.16, LEAN * 0.8, 'in'],
    [AT.pull + 0.8, 0, 'out'],
  ]);
  const walking = u > 0 && u < WALK;
  // a little wriggle to seal it, and a tug before it comes free
  const seal =
    t > AT.plug && t < AT.pull
      ? Math.sin((t - AT.plug) * 5) * Math.exp(-(t - AT.plug) * 1.1)
      : 0;
  const tug = bump(t, AT.pull - 0.4, AT.pull);
  const spot = bump(t, 0.15, 0.75);
  const check = bump(t, AT.pull + 0.75, AT.turn);
  return add(walking ? stride(u, WALK) : STANDING, lean(lv), {
    root: { x, sx: facingBack ? -1 : 1 },
    body: { x: -3 * tug },
    neck: { r: 1.6 * seal - 5 * spot + 7 * check },
    // her head levels out, so her nose points into the hole
    h: { r: 2 * seal - 8 * spot + 5 * check - (44 * lv) / LEAN },
    e: {
      r:
        -26 * spot -
        14 * bump(t, AT.plug + 0.9, AT.plug + 1.2) -
        14 * bump(t, AT.plug + 1.4, AT.plug + 1.7) -
        22 * bump(t, AT.pull, AT.pull + 0.5),
    },
    t: { r: (walking ? 0 : 14) + 16 * check * Math.sin(t * 15) },
  });
}

scene({
  id: 'dyke',
  title: 'Nose in the dyke',
  text: 'In painted clogs, she spots a leak in the dyke, walks over and plugs it with her nose. The last of the water falls to the ground and soaks in, so she pulls her nose out and walks home.',
  len: AT.end,
  still: AT.plug + 1,
  init(r) {
    const plugged = body(AT.plug + 0.6);
    const [hx, hy] = mouthAt(worlds(plugged), plugged);
    r.hole = [hx - 6, hy];
    // the dyke's face slopes through the hole
    const slope = (y) => hx - 5 + (hy - y) * 0.22;
    const top = 88;
    const right = 372;
    shape(
      r.back,
      `M${slope(top) + 26} ${top + 10}C${slope(top) + 40} ${top + 5} ${right - 14} ${top + 14} ${right} ${top + 9}L${right} 262L${slope(top) + 26} 262Z`,
      INK.water,
      'sea',
    );
    r.mill = make(r.back, 'windmill');
    place(r.mill, slope(top) + 17, top - 5, 0, 0.82);
    const wall = `M${slope(262)} 262L${slope(top)} ${top}L${slope(top) + 30} ${top}L${slope(top) + 44} 262Z`;
    const bricks = el('g', { 'data-name': 'dyke' }, r.back);
    shape(bricks, wall, '#a9764a', 'dyke');
    for (const [i, y] of [112, 134, 156, 178, 200, 222, 244].entries()) {
      line(
        bricks,
        `M${slope(y) + 1} ${y}L${slope(top) + 30 + (y - top) * 0.08} ${y}`,
        '#8a5c36',
        2.4,
        'course',
      );
      line(
        bricks,
        `M${slope(y) + (i % 2 ? 13 : 24)} ${y - 20}L${slope(y) + (i % 2 ? 13 : 24)} ${y - 2}`,
        '#8a5c36',
        2.4,
        'joint',
      );
    }
    box(
      r.back,
      slope(top) - 7,
      top - 9,
      45,
      12,
      6,
      INK.green,
      'grass on the dyke',
    );
    for (const dx of [2, 16, 29]) {
      line(
        r.back,
        `M${slope(top) + dx} ${top - 6}L${slope(top) + dx - 2} ${top - 15}`,
        INK.green,
        3,
        'grass',
      );
    }
    r.waves = [0, 1].map(() => line(r.back, 'M0 0', INK.waterLight, 3, 'wave'));
    r.sea = [slope(top) + 46, right - 5, top + 24];
    box(r.back, -98, GROUND - 1, slope(255) + 100, 8, 4, INK.green, 'grass');
    r.puddle = oval(r.back, 0, GROUND + 1, 40, 5, INK.water, 'puddle');
    oval(r.back, ...r.hole, HOLE.rx, HOLE.ry, INK.dark, 'hole');
    line(
      r.back,
      `M${r.hole[0] + 2} ${hy - 9}L${r.hole[0] + 7} ${hy - 17}L${r.hole[0] + 4} ${hy - 25}`,
      INK.dark,
      2,
      'crack',
    );
    line(
      r.back,
      `M${r.hole[0]} ${hy + 9}L${r.hole[0] + 4} ${hy + 17}`,
      INK.dark,
      2,
      'crack',
    );
    // The wall beyond the hole is drawn again in front, so her nose goes in.
    const id = uniqueId('hole');
    const [ox, oy] = r.hole;
    const { rx, ry } = HOLE;
    el(
      'path',
      {
        d: `M${ox} ${oy - 18}h26v36h-26v${ry - 18}a${rx} ${ry} 0 0 0 0 ${-2 * ry}Z`,
      },
      el('clipPath', { id }, el('defs', {}, r.svg)),
    );
    el('g', { 'clip-path': `url(#${id})` }, r.front).append(
      bricks.cloneNode(true),
    );
    r.jet = line(r.back, 'M0 0', INK.water, 9, 'leak');
    r.jetLight = line(r.back, 'M0 0', INK.waterLight, 3, 'leak shine');
    r.drops = Array.from({ length: 9 }, () =>
      oval(r.front, 0, 0, 3, 3.6, INK.water, 'drop'),
    );
    r.level = shoes(r, 'clog');
  },
  pose(t, r) {
    const p = body(t);
    r.level(worlds(p));
    sync(r, p);
    r.mill.sails.setAttribute(
      'transform',
      `rotate(${((180 * t) / AT.end).toFixed(2)})`,
    );
    const [x0, x1, wy] = r.sea;
    r.waves.forEach((wave, row) => {
      wave.setAttribute(
        'd',
        trace(
          (u) => [
            lerp(x0 + row * 6, x1 - row * 8, u),
            wy +
              row * 20 +
              2.6 * Math.sin(u * 9 + row * 2 + (2 * Math.PI * 4 * t) / AT.end),
          ],
          14,
        ),
      );
    });

    // Water that has left the hole keeps falling. Her nose cuts it off at the
    // source, so the end of the stream drops to the ground after the rest.
    // Once she's home it breaks out again, and its front falls the same way.
    const [hx, hy] = r.hole;
    const again = AT.home + 0.25;
    const tail = t < again ? clamp((t - CUT) / FALL) : 0;
    const tip = t < again ? 1 : clamp((t - again) / FALL);
    const running = tail < 1 && tip > 0;
    const arc = (u) => [hx - 2 - 58 * u, hy + (GROUND - hy) * u * u];
    const pulse = 1 + 0.12 * Math.sin((2 * Math.PI * 30 * t) / AT.end);
    r.jet.setAttribute(
      'd',
      trace((u) => arc(lerp(tail, tip, u))),
    );
    r.jetLight.setAttribute(
      'd',
      trace((u) => {
        const [x, y] = arc(lerp(tail, tip, 0.03 + u * 0.93));
        return [x + 1, y - 1.5];
      }),
    );
    r.jet.style.strokeWidth = 9 * pulse * (1 - 0.35 * tail);
    r.jetLight.style.strokeWidth = 3 * (1 - 0.35 * tail);
    r.jet.style.opacity = r.jetLight.style.opacity = running ? 1 : 0;

    // The puddle spreads while it leaks, then soaks into the ground.
    const pool = k(t, [
      [0, 0.8],
      [CUT + FALL, 1.1],
      [AT.turn + 0.6, 0, 'io'],
      [again + FALL * 0.9, 0],
      [AT.end, 0.8, 'out'],
    ]);
    r.puddle.setAttribute('cx', hx - 58);
    r.puddle.setAttribute('rx', 44 * pool);
    r.puddle.setAttribute('ry', 5 * clamp(pool * 2));

    const landing = tip === 1 && tail < 1;
    r.drops.forEach((drop, i) => {
      const u = mod((t * 24) / AT.end + i / 9, 1);
      if (i % 3 === 0) {
        // the last few drops fall after the end of the stream
        const at = (t - CUT - 0.05 - i * 0.025) / FALL;
        const [x, y] = arc(clamp(at));
        drop.setAttribute('cx', x + (i - 3) * 0.8);
        drop.setAttribute('cy', y);
        drop.style.opacity = at > 0 && at < 1 && t < again ? 1 : 0;
        return;
      }
      const a = 215 + ((i * 47) % 110);
      drop.setAttribute('cx', hx - 60 + Math.cos(a * RAD) * 26 * u);
      drop.setAttribute(
        'cy',
        GROUND - 2 + Math.sin(a * RAD) * 26 * u + 34 * u * u,
      );
      drop.style.opacity = landing ? 1 - u : 0;
    });
    return p;
  },
});
