import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { dotsIn } from './dots/formations';
import { formatHour, formatValue, parseHours, percentOf } from './format';
import { phoneWidth, skySpots } from './geometry';

const PAGES = join(process.cwd(), 'content/main');
const files = readdirSync(PAGES).filter((file) =>
  /^wrapped-\d{4}\.json$/.test(file),
);

describe.each(files)('%s', (file) => {
  const page = JSON.parse(readFileSync(join(PAGES, file), 'utf8'));
  const stats = page.blocks.filter((b) => b._template === 'wrappedStat');
  const scenes = stats.flatMap((stat) => stat.scene);
  const ofType = (type: string) => scenes.filter((s) => s._template === type);
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  it('tells every stat with its own scene', () => {
    expect(stats.length).toBeGreaterThan(0);
    expect(scenes).toHaveLength(stats.length);
    const kinds = scenes.map((scene) => scene._template);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('says who every stat counts, and when', () => {
    for (const stat of stats) {
      expect(stat.whoCounted).toBeTruthy();
      expect(stat.period).toBeTruthy();
    }
  });

  it('adds up to 100 wherever it draws 100', () => {
    for (const { mainCount, languages } of ofType('helloWall')) {
      expect(mainCount + sum(languages.map((l) => l.count))).toBe(100);
    }
    for (const { up, down } of ofType('liftOff')) {
      expect(up + down).toBe(100);
    }
    for (const { desktop, phone } of ofType('toScale')) {
      expect(desktop + phone).toBe(100);
    }
    for (const { apps } of ofType('climb')) {
      expect(sum(apps.map((app) => app.before))).toBe(100);
      expect(sum(apps.map((app) => app.after))).toBe(100);
    }
  });

  it('has a headline that matches the scene under it', () => {
    for (const stat of stats) {
      const [scene] = stat.scene;
      const headline = Number.parseInt(stat.stat.replace(/,/g, ''), 10);
      const last = scene.points?.[scene.points.length - 1].value;
      const drawn = {
        climb: last,
        takeover: last,
        helloWall: scene.mainCount,
        liftOff: scene.up,
        toScale: scene.desktop,
        closingGap: scene.rows?.find((row) => row.highlight)?.after,
        twoJars: Math.round((scene.after / scene.before - 1) * 100),
      }[scene._template];
      if (drawn !== undefined) {
        expect(drawn).toBe(headline);
      }
    }
  });

  it('spells the hero with the commits the first scene sorts', () => {
    const [{ months, perDot }] = ofType('commitDots');
    const [hero] = page.blocks.filter((b) => b._template === 'wrappedHero');
    const dots = sum(months.map((month) => dotsIn(month, perDot)));
    // Each month is rounded to whole dots, so a few can go missing.
    expect(Math.abs(dots - hero.dotCount)).toBeLessThan(months.length);
  });

  it('puts every event on a point that exists', () => {
    for (const { points, events } of ofType('takeover')) {
      const labels = points.map((point) => point.label);
      for (const event of events ?? []) {
        expect(labels).toContain(event.at);
      }
    }
  });

  it('has 24 hours in every day', () => {
    for (const { days } of ofType('week')) {
      expect(days).toHaveLength(7);
      for (const day of days) {
        expect(parseHours(day.hours)).toHaveLength(24);
      }
    }
  });

  it('ranks countries from biggest to smallest', () => {
    for (const { places } of ofType('planet')) {
      const values = places.map((place) => place.value);
      expect(values).toEqual([...values].sort((a, b) => b - a));
    }
  });
});

describe('scenes', () => {
  it('finds a place in the sky for every site, clear of the words', () => {
    const middle = { width: 58, from: 24, to: 80 };
    const spots = skySpots(86, middle, 0.62);
    expect(spots).toHaveLength(86);
    expect(new Set(spots.map(({ x, y }) => `${x} ${y}`)).size).toBe(86);
  });

  it('draws the phone in proportion to the desktop', () => {
    // Areas: 6 to 94, for a 9:19 phone beside a 16:10 desktop.
    const width = phoneWidth(94, 6) / 100;
    const desktopArea = 1 / (16 / 10);
    const phoneArea = width ** 2 / (9 / 19);
    expect(phoneArea / desktopArea).toBeCloseTo(6 / 94);
  });
});

describe('format', () => {
  it('writes numbers the way a reader expects', () => {
    expect(formatValue(1334)).toBe('1,334');
    expect(formatValue(28, '%')).toBe('28%');
  });

  it('draws bars in proportion', () => {
    expect(percentOf(50, 200)).toBe('25%');
    expect(percentOf(null, 200)).toBe('0%');
  });

  it('reads and writes hours', () => {
    expect(parseHours('1, 2,3')).toEqual([1, 2, 3]);
    expect(formatHour(0)).toBe('12 am');
    expect(formatHour(14)).toBe('2 pm');
  });
});
