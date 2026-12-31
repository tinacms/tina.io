import type { Box, LlamaColour } from './formations';
import { seeded } from './formations';
import { HEIGHT_PER_RADIUS, LLAMA_ICON } from './llama';

/** Where one llama is at one moment. */
export type Pose = {
  x: number;
  y: number;
  r: number;
  colour: LlamaColour;
  angle: number;
};

type PourOptions = {
  count: number;
  /** Llamas in the fullest cup. Every cup beside it uses the same llama. */
  fullAt: number;
  /** How high up the cup `fullAt` llamas settle, 0 to 1. */
  fill: number;
  colour: LlamaColour;
  /** The inside of the cup, standing upright. */
  cup: Box;
  /** The radius of the cup's two bottom corners. */
  corner: number;
  /** The side the stream starts on: 1 is right, -1 is left. */
  side: 1 | -1;
};

/** The fullest cup takes this long to pour, and all are still by the end. */
const POUR_SECONDS = 3.2;
const CALM_SECONDS = 1.4;
export const POUR_AND_SETTLE_SECONDS = 7;

/** Steps a second. Many small steps are what keep a deep pile solid. */
const STEPS = 480;
const STEP = 1 / STEPS;

// Lengths are in cup heights, so a phone's small cup pours like a big one.
const GRAVITY = 4.6;
const SPOUT_HEIGHT = 0.21;
const SPOUT_SPEED = 1.9;
/** The stream swings this far across the cup, this many times, or it heaps. */
const SWING = 0.32;
const SWINGS = 4;
const LANES = 3;
/** Llamas grow to full size this fast, so they don't pop up in mid-air. */
const GROW_SECONDS = 0.1;

/**
 * The logo llama as circles, in the units of its icon: x, y, radius. They bump
 * into each other and hook legs over necks, but one llama never bends.
 */
const BODY = [
  [43, 6, 5],
  [40, 19, 6.5],
  [37.5, 33, 8],
  [24, 42, 9],
  [10, 43, 9],
  [37.5, 60, 6],
  [11, 60, 7.5],
];
const PARTS = BODY.length;
/** Set so that a full cup settles at `fill`, with the gaps between llamas. */
const PACKING = 2.5;
/** How well llamas grip each other. Any more and they pile up in a heap. */
const GRIP = 0.06;
/** Overlapping llamas move apart by this much of a llama a step at most. */
const SHOVE = 0.02;
/** How much of a bump bounces back. Llamas are mostly wool. */
const BOUNCE = 0.1;
/**
 * Llamas know who is within this much of a llama. They look again when one may
 * have moved half of that, but no sooner than this many steps.
 */
const LOOK_AHEAD = 0.12;
const LOOK_EVERY = 5;

/** With motion off they start in rows this far apart, and drop for this long. */
const STACK_GAP = 0.65;
const STACK_SECONDS = 2;

/** The cup rocks on its base like a spring, pushed by the llamas in it. */
const ROCK_SPEED = 5.6;
const ROCK_DAMPING = 0.12;
const ROCK_WEIGHT = 1.8;
const ROCK_MOST = 0.1;

const clamp = (value: number, most: number) =>
  Math.min(most, Math.max(-most, value));

/** Where the llama balances, and how hard it is to spin. Its mass is 1. */
const balance = () => {
  let area = 0;
  let x = 0;
  let y = 0;
  for (const [cx, cy, r] of BODY) {
    area += r * r;
    x += cx * r * r;
    y += cy * r * r;
  }
  x /= area;
  y /= area;
  let inertia = 0;
  for (const [cx, cy, r] of BODY) {
    inertia += ((r * r) / 2 + (cx - x) ** 2 + (cy - y) ** 2) * ((r * r) / area);
  }
  return { x, y, inertia };
};
const MIDDLE = balance();

/**
 * Llamas poured into a cup like beans into a jar. Each is a solid object that
 * falls, spins, knocks into the others and comes to rest at whatever angle it
 * lands. The cup rocks as their weight moves. The same input always settles the
 * same way.
 *
 * This is "Detailed Rigid Body Simulation with Extended Position Based
 * Dynamics" (Müller and others, 2020) in 2D: move everyone, push apart whoever
 * overlaps, and take each llama's speed from where it ended up.
 */
export const pour = ({
  count,
  fullAt,
  fill,
  colour,
  cup,
  corner,
  side,
}: PourOptions) => {
  const { width, height } = cup;
  const half = width / 2;
  /** The room each llama gets, less what the round corners take. */
  const room =
    (width * height * fill - 2 * (1 - Math.PI / 4) * corner * corner) /
    Math.max(1, fullAt);
  /** How tall a llama is, in pixels, and its icon's scale. */
  const tall = Math.sqrt(room * PACKING);
  const scale = tall / LLAMA_ICON.height;

  // Each circle, measured from where the llama balances, with up as positive.
  const partX = BODY.map(([x]) => (x - MIDDLE.x) * scale);
  const partY = BODY.map(([, y]) => (MIDDLE.y - y) * scale);
  const partR = BODY.map(([, , r]) => r * scale);
  const biggest = Math.max(...partR);
  const lightness = 1 / (MIDDLE.inertia * scale * scale);
  const shove = tall * SHOVE;
  const ahead = tall * LOOK_AHEAD;

  // Measured from the middle of the cup's base, with up as positive.
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  const angle = new Float64Array(count);
  const oldX = new Float64Array(count);
  const oldY = new Float64Array(count);
  const oldAngle = new Float64Array(count);
  const speedX = new Float64Array(count);
  const speedY = new Float64Array(count);
  const spin = new Float64Array(count);
  const cos = new Float64Array(count);
  const sin = new Float64Array(count);

  const cell = 2 * biggest + ahead;
  const columns = Math.ceil((width * 1.6) / cell) + 2;
  const rows = Math.ceil((height * 2.5) / cell) + 2;
  const heads = new Int32Array(columns * rows);
  const next = new Int32Array(count * PARTS);
  const spotX = new Float64Array(count * PARTS);
  const spotY = new Float64Array(count * PARTS);
  let pairs = new Int32Array(count * PARTS * 12);
  let pairCount = 0;
  let lookedAt = 0;
  /** How far anyone may have moved since they last looked, in pixels. */
  let moved = 0;
  /** Who touched in this step: both llamas, which way, and both levers. */
  const touches: number[] = [];

  const rate = fullAt / POUR_SECONDS;
  const spout = height * (1 + SPOUT_HEIGHT);
  let steps = 0;
  let poured = 0;
  let tilt = 0;
  let tilting = 0;

  /** Lets go of the next llama at any old angle, in one of the lanes. */
  const release = () => {
    const i = poured;
    const lane = (i % LANES) - (LANES - 1) / 2;
    const swing = Math.sin((i / fullAt) * SWINGS * 2 * Math.PI + 0.6);
    x[i] =
      side * swing * width * SWING +
      (lane + (seeded(i, 32) - 0.5) * 0.3) * tall;
    y[i] = spout + seeded(i, 33) * tall * 0.4;
    angle[i] = seeded(i, 35) * 2 * Math.PI;
    speedX[i] = (seeded(i, 34) - 0.5) * 0.3 * height;
    speedY[i] = -SPOUT_SPEED * height;
    spin[i] = (seeded(i, 36) - 0.5) * 24;
    poured += 1;
  };

  const cellOf = (value: number, most: number) =>
    Math.min(most - 1, Math.max(0, Math.floor(value / cell)));

  /** Every two circles that could touch soon, from different llamas. */
  const findPairs = () => {
    heads.fill(-1);
    pairCount = 0;
    for (let i = 0; i < poured; i += 1) {
      const first = i * PARTS;
      for (let a = first; a < first + PARTS; a += 1) {
        const part = a - first;
        spotX[a] = x[i] + partX[part] * cos[i] - partY[part] * sin[i];
        spotY[a] = y[i] + partX[part] * sin[i] + partY[part] * cos[i];
        const column = cellOf(spotX[a] + width * 0.8, columns);
        const row = cellOf(spotY[a] + cell, rows);
        const lastRow = Math.min(rows - 1, row + 1);
        const lastColumn = Math.min(columns - 1, column + 1);
        for (let r = Math.max(0, row - 1); r <= lastRow; r += 1) {
          for (let c = Math.max(0, column - 1); c <= lastColumn; c += 1) {
            for (let b = heads[r * columns + c]; b >= 0; b = next[b]) {
              const dx = spotX[a] - spotX[b];
              const dy = spotY[a] - spotY[b];
              const near = partR[part] + partR[b % PARTS] + ahead;
              if (b < first && dx * dx + dy * dy < near * near) {
                if (pairCount + 2 > pairs.length) {
                  const more = new Int32Array(pairs.length * 2);
                  more.set(pairs);
                  pairs = more;
                }
                pairs[pairCount] = a;
                pairs[pairCount + 1] = b;
                pairCount += 2;
              }
            }
          }
        }
        next[a] = heads[row * columns + column];
        heads[row * columns + column] = a;
      }
    }
  };

  /** Pushes llama `i` at a point, which is rx,ry from where it balances. */
  const push = (
    i: number,
    rx: number,
    ry: number,
    byX: number,
    byY: number,
  ) => {
    x[i] += byX;
    y[i] += byY;
    const turn = (rx * byY - ry * byX) * lightness;
    angle[i] += turn;
    // Small enough a turn that this is as good as working out both again.
    const before = cos[i];
    cos[i] -= sin[i] * turn;
    sin[i] += before * turn;
  };

  /** Moves apart whoever overlaps, and lets them grip where they touch. */
  const separate = () => {
    touches.length = 0;
    for (let p = 0; p < pairCount; p += 2) {
      const a = pairs[p];
      const b = pairs[p + 1];
      const partA = a % PARTS;
      const partB = b % PARTS;
      const i = (a - partA) / PARTS;
      const j = (b - partB) / PARTS;
      let ax = partX[partA] * cos[i] - partY[partA] * sin[i];
      let ay = partX[partA] * sin[i] + partY[partA] * cos[i];
      let bx = partX[partB] * cos[j] - partY[partB] * sin[j];
      let by = partX[partB] * sin[j] + partY[partB] * cos[j];
      const dx = x[i] + ax - x[j] - bx;
      const dy = y[i] + ay - y[j] - by;
      const touching = partR[partA] + partR[partB];
      const squared = dx * dx + dy * dy;
      if (squared >= touching * touching || squared === 0) {
        continue;
      }
      const distance = Math.sqrt(squared);
      const nx = dx / distance;
      const ny = dy / distance;
      ax -= nx * partR[partA];
      ay -= ny * partR[partA];
      bx += nx * partR[partB];
      by += ny * partR[partB];
      const armA = ax * ny - ay * nx;
      const armB = bx * ny - by * nx;
      const apart =
        Math.min(shove, touching - distance) /
        (2 + (armA * armA + armB * armB) * lightness);

      // How far the two have slid past each other in this step.
      const slide =
        (x[i] - oldX[i] - x[j] + oldX[j]) * -ny +
        (y[i] - oldY[i] - y[j] + oldY[j]) * nx +
        (ax * nx + ay * ny) * (angle[i] - oldAngle[i]) -
        (bx * nx + by * ny) * (angle[j] - oldAngle[j]);
      const alongA = ax * nx + ay * ny;
      const alongB = bx * nx + by * ny;
      const grip = clamp(
        -slide / (2 + (alongA * alongA + alongB * alongB) * lightness),
        apart * GRIP,
      );
      const byX = nx * apart - ny * grip;
      const byY = ny * apart + nx * grip;
      push(i, ax, ay, byX, byY);
      push(j, bx, by, -byX, -byY);
      touches.push(i, j, nx, ny, armA, armB);
    }
  };

  /** Being pushed apart mustn't throw llamas apart, or they'd hop about. */
  const soften = () => {
    for (let t = 0; t < touches.length; t += 6) {
      const i = touches[t];
      const j = touches[t + 1];
      const nx = touches[t + 2];
      const ny = touches[t + 3];
      const armA = touches[t + 4];
      const armB = touches[t + 5];
      const parting =
        (speedX[i] - speedX[j]) * nx +
        (speedY[i] - speedY[j]) * ny +
        armA * spin[i] -
        armB * spin[j];
      if (parting > 0) {
        const less =
          (parting * (BOUNCE - 1)) /
          (2 + (armA * armA + armB * armB) * lightness);
        speedX[i] += nx * less;
        speedY[i] += ny * less;
        spin[i] += armA * less * lightness;
        speedX[j] -= nx * less;
        speedY[j] -= ny * less;
        spin[j] -= armB * less * lightness;
      }
    }
  };

  /** Keeps everyone in the cup. Returns how hard they lean it over. */
  const contain = () => {
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    let lean = 0;
    for (let i = 0; i < poured; i += 1) {
      for (let part = 0; part < PARTS; part += 1) {
        const radius = partR[part];
        const rx = partX[part] * cos[i] - partY[part] * sin[i];
        const ry = partX[part] * sin[i] + partY[part] * cos[i];
        const across = (x[i] + rx) * cosTilt - (y[i] + ry) * sinTilt;
        const up = (x[i] + rx) * sinTilt + (y[i] + ry) * cosTilt;
        let toAcross = clamp(across, half - radius);
        let toUp = Math.max(radius, up);
        const inCorner = Math.abs(across) - (half - corner);
        if (inCorner > 0 && up < corner) {
          const distance = Math.sqrt(inCorner ** 2 + (corner - up) ** 2);
          const most = corner - radius;
          if (distance > most) {
            const pull = most / distance;
            toAcross = Math.sign(across) * (half - corner + inCorner * pull);
            toUp = corner - (corner - up) * pull;
          }
        }
        if (toAcross === across && toUp === up) {
          continue;
        }
        // What pushes the llama in also pushes the cup out, about its base.
        lean += (across - toAcross) * toUp - (up - toUp) * toAcross;
        const inX = (toAcross - across) * cosTilt + (toUp - up) * sinTilt;
        const inY = (toUp - up) * cosTilt - (toAcross - across) * sinTilt;
        const distance = Math.sqrt(inX * inX + inY * inY);
        const nx = inX / distance;
        const ny = inY / distance;
        const armX = rx - nx * radius;
        const armY = ry - ny * radius;
        const arm = armX * ny - armY * nx;
        const inwards = distance / (1 + arm * arm * lightness);
        const along = armX * nx + armY * ny;
        const slide =
          (x[i] - oldX[i]) * -ny +
          (y[i] - oldY[i]) * nx +
          along * (angle[i] - oldAngle[i]);
        const grip = clamp(
          -slide / (1 + along * along * lightness),
          inwards * GRIP,
        );
        push(i, armX, armY, nx * inwards - ny * grip, ny * inwards + nx * grip);
      }
    }
    return lean;
  };

  /** `calm` goes from 0 to 1 at the end, so the last frame is at rest. */
  const step = (calm: number) => {
    steps += 1;
    while (poured < count && poured < steps * STEP * rate) {
      release();
    }
    let fastest = 0;
    for (let i = 0; i < poured; i += 1) {
      const turning = (spin[i] * tall) / 2;
      fastest = Math.max(
        fastest,
        speedX[i] * speedX[i] + speedY[i] * speedY[i] + turning * turning,
      );
      speedY[i] -= GRAVITY * height * STEP;
      oldX[i] = x[i];
      oldY[i] = y[i];
      oldAngle[i] = angle[i];
      x[i] += speedX[i] * STEP;
      y[i] += speedY[i] * STEP;
      angle[i] += spin[i] * STEP;
      cos[i] = Math.cos(angle[i]);
      sin[i] = Math.sin(angle[i]);
    }
    moved += Math.sqrt(fastest) * STEP;
    if (moved > ahead / 2 && steps - lookedAt >= LOOK_EVERY) {
      findPairs();
      lookedAt = steps;
      moved = 0;
    }
    separate();
    const lean = contain();
    const keep = Math.exp(-calm * 14 * STEP);
    for (let i = 0; i < poured; i += 1) {
      speedX[i] = ((x[i] - oldX[i]) / STEP) * keep;
      speedY[i] = ((y[i] - oldY[i]) / STEP) * keep;
      spin[i] = ((angle[i] - oldAngle[i]) / STEP) * keep;
    }
    soften();
    const weight =
      (lean / STEP / STEP / height / height / fullAt) * ROCK_WEIGHT;
    const upright = ROCK_SPEED * (1 + calm);
    tilting +=
      (weight * (1 - calm) -
        upright * upright * tilt -
        2 * (ROCK_DAMPING + calm) * upright * tilting) *
      STEP;
    tilt = clamp(tilt + tilting * STEP, ROCK_MOST);
  };

  /** Skips the pour: starts everyone in loose rows, just above each other. */
  const stack = () => {
    const across = Math.max(1, Math.floor(width / tall));
    const gap = width / across;
    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(i / across);
      x[i] = ((i % across) + 0.5) * gap - half;
      y[i] = (row + 0.5) * gap * STACK_GAP;
      angle[i] = seeded(i, 35) * 2 * Math.PI;
    }
    speedX.fill(0);
    speedY.fill(0);
    spin.fill(0);
    poured = count;
    moved = tall;
    steps = (POUR_AND_SETTLE_SECONDS - STACK_SECONDS) * STEPS;
  };

  return {
    /** Runs the pour to a share of its time. Going back starts it again. */
    playTo: (share: number) => {
      const wanted = Math.round(share * POUR_AND_SETTLE_SECONDS * STEPS);
      if (wanted < steps) {
        steps = 0;
        poured = 0;
        pairCount = 0;
        lookedAt = 0;
        moved = 0;
        tilt = 0;
        tilting = 0;
      }
      if (share === 1 && steps === 0) {
        stack();
      }
      while (steps < wanted) {
        const left = POUR_AND_SETTLE_SECONDS - steps * STEP;
        step(Math.max(0, 1 - left / CALM_SECONDS));
      }
    },
    /** How far over the cup leans, in radians, clockwise. */
    tilt: () => tilt,
    poses: (): Pose[] => {
      // Llamas are drawn from the middle of the icon, not where they balance.
      const toX = (LLAMA_ICON.width / 2 - MIDDLE.x) * scale;
      const toY = (MIDDLE.y - LLAMA_ICON.height / 2) * scale;
      return Array.from({ length: poured }, (_, i) => ({
        x: cup.x + half + x[i] + toX * cos[i] - toY * sin[i],
        y: cup.y + height - y[i] - toX * sin[i] - toY * cos[i],
        r:
          (tall / HEIGHT_PER_RADIUS) *
          Math.min(1, (steps * STEP - i / rate) / GROW_SECONDS),
        colour,
        angle: -angle[i],
      }));
    },
  };
};
