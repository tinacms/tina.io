import type { Box, LlamaColour } from './formations';
import { packed, seeded } from './formations';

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
  /** The side the stream lands on: 1 is right, -1 is left. */
  side: 1 | -1;
};

/** The fullest cup takes this long to pour, and all are still by the end. */
const POUR_SECONDS = 2.6;
const CALM_SECONDS = 1.6;
export const POUR_AND_SETTLE_SECONDS = 7;

/** Steps a second. Fast enough that no llama falls through another. */
const STEPS = 360;
const STEP = 1 / STEPS;

// Lengths are in cup heights, so a phone's small cup pours like a big one.
const GRAVITY = 4.6;
/** Above the rim. Much higher, and they'd splash back out of the cup. */
const SPOUT_HEIGHT = 0.21;
const SPOUT_SPEED = 1.9;
const SPOUT_DRIFT = 0.45;
const LANES = 3;
/** Llamas grow to full size this fast, so they don't pop up in mid-air. */
const GROW_SECONDS = 0.1;

// The llamas are the particles of a liquid, or they'd pile up like gravel.
// This is "Position Based Fluids" (Macklin and Müller, 2013) in 2D.
/** How far a llama feels its neighbours, in llamas. */
const REACH = 2.3;
/** Set so that a full cup settles at `fill`: walls and weight squeeze them. */
const PACKING = 1.022;
const SOFTNESS = 0.02;
/** Llamas this close, in llamas, bump into each other. */
const BUMP = 0.84;
/** How much neighbours drag each other along. Low is runny, high is honey. */
const THICKNESS = 0.002;

/** The cup rocks on its base like a spring, pushed by the llamas in it. */
const ROCK_SPEED = 5.6;
const ROCK_DAMPING = 0.12;
const ROCK_WEIGHT = 8;
const ROCK_MOST = 0.1;

/** How much a bump turns a llama, and how hard its feet pull it upright. */
const GRIP = 14;
const RIGHTING = 70;
const SPIN_DRAG = 4;

const clamp = (value: number, most: number) =>
  Math.min(most, Math.max(-most, value));

/**
 * Llamas poured into a cup, where they slosh and come to rest. The cup rocks as
 * their weight moves. The same input always settles the same way.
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
  const size = Math.sqrt(room);
  const radius = size * 0.5;
  const crowded = 1 / (room * PACKING);
  const reach = size * REACH;
  const bump = size * BUMP;
  const densityScale = 4 / (Math.PI * reach ** 8);
  const pushScale = -30 / (Math.PI * reach ** 5);
  const own = densityScale * reach ** 6;

  // Measured from the middle of the cup's base, with up as positive.
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  const oldX = new Float64Array(count);
  const oldY = new Float64Array(count);
  const speedX = new Float64Array(count);
  const speedY = new Float64Array(count);
  const angle = new Float64Array(count);
  const spin = new Float64Array(count);
  const density = new Float64Array(count);
  const slopeX = new Float64Array(count);
  const slopeY = new Float64Array(count);
  const slopes = new Float64Array(count);
  const squeeze = new Float64Array(count);

  const columns = Math.ceil((width * 1.6) / reach) + 2;
  const rows = Math.ceil((height * 2.5) / reach) + 2;
  const heads = new Int32Array(columns * rows);
  const next = new Int32Array(count);
  let pairs = new Int32Array(count * 40);
  let pairCount = 0;

  const rate = fullAt / POUR_SECONDS;
  const spout = height * (1 + SPOUT_HEIGHT);
  let steps = 0;
  let poured = 0;
  let tilt = 0;
  let tilting = 0;

  /** Lets go of the next llama, in one of the stream's lanes. */
  const release = () => {
    const i = poured;
    const lane = (i % LANES) - (LANES - 1) / 2;
    x[i] = -side * half * 0.15 + (lane + (seeded(i, 32) - 0.5) * 0.4) * size;
    y[i] = spout + seeded(i, 33) * radius;
    speedX[i] = side * SPOUT_DRIFT * height * (0.9 + seeded(i, 34) * 0.2);
    speedY[i] = -SPOUT_SPEED * height;
    angle[i] = (seeded(i, 35) - 0.5) * 2;
    spin[i] = (seeded(i, 36) - 0.5) * 24;
    poured += 1;
  };

  const cellOf = (value: number, most: number) =>
    Math.min(most - 1, Math.max(0, Math.floor(value / reach)));

  /** Everyone close enough to feel each other, two at a time. */
  const findPairs = () => {
    heads.fill(-1);
    pairCount = 0;
    for (let i = 0; i < poured; i += 1) {
      const column = cellOf(x[i] + width * 0.8, columns);
      const row = cellOf(y[i] + reach, rows);
      const lastRow = Math.min(rows - 1, row + 1);
      const lastColumn = Math.min(columns - 1, column + 1);
      for (let r = Math.max(0, row - 1); r <= lastRow; r += 1) {
        for (let c = Math.max(0, column - 1); c <= lastColumn; c += 1) {
          for (let j = heads[r * columns + c]; j >= 0; j = next[j]) {
            const dx = x[i] - x[j];
            const dy = y[i] - y[j];
            if (dx * dx + dy * dy < reach * reach) {
              if (pairCount + 2 > pairs.length) {
                const more = new Int32Array(pairs.length * 2);
                more.set(pairs);
                pairs = more;
              }
              pairs[pairCount] = i;
              pairs[pairCount + 1] = j;
              pairCount += 2;
            }
          }
        }
      }
      next[i] = heads[row * columns + column];
      heads[row * columns + column] = i;
    }
  };

  /** Spreads out whoever is too crowded, which is what makes it a liquid. */
  const spread = () => {
    density.fill(own);
    slopeX.fill(0);
    slopeY.fill(0);
    slopes.fill(0);
    for (let p = 0; p < pairCount; p += 2) {
      const i = pairs[p];
      const j = pairs[p + 1];
      const dx = x[i] - x[j];
      const dy = y[i] - y[j];
      const squared = dx * dx + dy * dy;
      if (squared >= reach * reach || squared === 0) {
        continue;
      }
      const near = reach * reach - squared;
      const crowd = densityScale * near * near * near;
      density[i] += crowd;
      density[j] += crowd;
      const distance = Math.sqrt(squared);
      const push = (pushScale * (reach - distance) ** 2) / distance / crowded;
      slopeX[i] += dx * push;
      slopeY[i] += dy * push;
      slopeX[j] -= dx * push;
      slopeY[j] -= dy * push;
      const square = push * push * squared;
      slopes[i] += square;
      slopes[j] += square;
    }
    for (let i = 0; i < poured; i += 1) {
      const over = density[i] / crowded - 1;
      squeeze[i] =
        over > 0
          ? -over /
            (slopes[i] +
              slopeX[i] * slopeX[i] +
              slopeY[i] * slopeY[i] +
              SOFTNESS / room)
          : 0;
    }
    for (let p = 0; p < pairCount; p += 2) {
      const i = pairs[p];
      const j = pairs[p + 1];
      const dx = x[i] - x[j];
      const dy = y[i] - y[j];
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance >= reach || distance === 0) {
        continue;
      }
      let push =
        ((squeeze[i] + squeeze[j]) * pushScale * (reach - distance) ** 2) /
        distance /
        crowded;
      if (distance < bump) {
        push += ((bump - distance) / distance) * 0.25;
        // Whoever brushes past turns, and both sides turn the same way.
        const slide =
          ((speedY[i] - speedY[j]) * dx - (speedX[i] - speedX[j]) * dy) /
          distance;
        const turn = clamp((slide / size) * GRIP * STEP, 0.5);
        spin[i] += turn;
        spin[j] += turn;
      }
      x[i] += dx * push;
      y[i] += dy * push;
      x[j] -= dx * push;
      y[j] -= dy * push;
    }
  };

  /** Keeps everyone in the cup. Returns how hard they lean it over. */
  const contain = () => {
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    let lean = 0;
    for (let i = 0; i < poured; i += 1) {
      const across = x[i] * cos - y[i] * sin;
      const up = x[i] * sin + y[i] * cos;
      let toAcross = clamp(across, half - radius);
      let toUp = Math.max(radius, up);
      const inCorner = Math.abs(across) - (half - corner);
      if (inCorner > 0 && up < corner) {
        const distance = Math.hypot(inCorner, corner - up);
        const most = Math.max(0, corner - radius);
        if (distance > most) {
          const pull = most / distance;
          toAcross = Math.sign(across) * (half - corner + inCorner * pull);
          toUp = corner - (corner - up) * pull;
        }
      }
      if (toAcross !== across || toUp !== up) {
        // What pushes the llama in also pushes the cup out, about its base.
        lean += (across - toAcross) * toUp - (up - toUp) * toAcross;
        x[i] = toAcross * cos + toUp * sin;
        y[i] = toUp * cos - toAcross * sin;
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
    for (let i = 0; i < poured; i += 1) {
      speedY[i] -= GRAVITY * height * STEP;
      oldX[i] = x[i];
      oldY[i] = y[i];
      x[i] += speedX[i] * STEP;
      y[i] += speedY[i] * STEP;
    }
    findPairs();
    let lean = contain();
    spread();
    lean += contain();
    spread();
    lean += contain();
    const keep = Math.exp(-calm * 14 * STEP);
    for (let i = 0; i < poured; i += 1) {
      speedX[i] = ((x[i] - oldX[i]) / STEP) * keep;
      speedY[i] = ((y[i] - oldY[i]) / STEP) * keep;
      spin[i] -= (Math.sin(angle[i]) * RIGHTING + spin[i] * SPIN_DRAG) * STEP;
      angle[i] += spin[i] * STEP;
    }
    for (let p = 0; p < pairCount; p += 2) {
      const i = pairs[p];
      const j = pairs[p + 1];
      const dragX = (speedX[j] - speedX[i]) * THICKNESS;
      const dragY = (speedY[j] - speedY[i]) * THICKNESS;
      speedX[i] += dragX;
      speedY[i] += dragY;
      speedX[j] -= dragX;
      speedY[j] -= dragY;
    }
    const weight =
      (lean / STEP / STEP / height / height / fullAt) * ROCK_WEIGHT;
    tilting +=
      (weight * (1 - calm) -
        ROCK_SPEED * ROCK_SPEED * tilt -
        2 * (ROCK_DAMPING + calm) * ROCK_SPEED * tilting) *
      STEP;
    tilt = clamp(tilt + tilting * STEP, ROCK_MOST);
  };

  /** Skips the pour: stacks everyone in the cup and lets them settle. */
  const stack = () => {
    const places = packed(count, fullAt, fill, colour, cup);
    places.forEach((place, i) => {
      x[i] = place.x - cup.x - half;
      y[i] = cup.y + height - place.y;
    });
    speedX.fill(0);
    speedY.fill(0);
    angle.fill(0);
    spin.fill(0);
    poured = places.length;
    steps = (POUR_AND_SETTLE_SECONDS - CALM_SECONDS / 2) * STEPS;
  };

  return {
    /** Runs the pour to a share of its time. Going back starts it again. */
    playTo: (share: number) => {
      const wanted = Math.round(share * POUR_AND_SETTLE_SECONDS * STEPS);
      if (wanted < steps) {
        steps = 0;
        poured = 0;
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
    poses: (): Pose[] =>
      Array.from({ length: poured }, (_, i) => ({
        x: cup.x + half + x[i],
        // A llama is taller than its room, so lift it to stand on the glass.
        y: cup.y + height - y[i] - radius * 0.25,
        r: radius * Math.min(1, (steps * STEP - i / rate) / GROW_SECONDS),
        colour,
        angle: angle[i],
      })),
  };
};
