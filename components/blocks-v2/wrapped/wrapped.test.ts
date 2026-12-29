import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { formatHour, formatValue, parseNumbers, percentOf } from './format';
import { crowdSpots, phoneWidth, skySpots, textUnits } from './geometry';
import { llamasIn } from './herd/formations';

const PAGES = join(process.cwd(), 'content/main');
const files = readdirSync(PAGES).filter((file) =>
  /^wrapped-\d{4}\.json$/.test(file),
);

describe.each(files)('%s', (file) => {
  const page = JSON.parse(readFileSync(join(PAGES, file), 'utf8'));
  const stats = page.blocks.filter((b) => b._template === 'wrappedStat');
  const scenes = stats.flatMap((stat) => stat.scene);
  const ofType = (type: string) => scenes.filter((s) => s._template === type);
  const [hero] = page.blocks.filter((b) => b._template === 'wrappedHero');
  const [cards] = page.blocks.filter((b) => b._template === 'wrappedCards');
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  it('tells every stat with its own scene', () => {
    expect(stats.length).toBeGreaterThan(0);
    expect(scenes).toHaveLength(stats.length);
    const kinds = scenes.map((scene) => scene._template);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('says who every stat counts, and when', () => {
    for (const stat of [hero.firstStat, ...stats]) {
      expect(stat.whoCounted).toBeTruthy();
      expect(stat.period).toBeTruthy();
    }
  });

  it('adds up to 100 wherever it draws 100', () => {
    for (const { mainCount, languages } of ofType('chorus')) {
      expect(mainCount + sum(languages.map((l) => l.count))).toBe(100);
    }
    for (const { up, down } of ofType('liftOff')) {
      expect(up + down).toBe(100);
    }
    for (const { desktop, phone } of ofType('toScale')) {
      expect(desktop + phone).toBe(100);
    }
    for (const { apps, points } of ofType('climb')) {
      const shares = apps.map((app) => parseNumbers(app.shares));
      points.forEach((_, i) => {
        expect(sum(shares.map((share) => share[i]))).toBe(100);
      });
    }
  });

  it('has a headline that matches the scene under it', () => {
    for (const stat of stats) {
      const [scene] = stat.scene;
      const headline = Number.parseInt(stat.stat.replace(/,/g, ''), 10);
      const last = scene.points?.[scene.points.length - 1].value;
      const drawn = {
        climb: last,
        crossover: last,
        chorus: scene.mainCount,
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

  it('makes the herd as big as the number it spells', () => {
    const { stat, months, perLlama } = hero.firstStat;
    const llamas = sum(months.map((month) => llamasIn(month, perLlama)));
    const commits = Number.parseInt(stat.replace(/,/g, ''), 10);
    // Each month is rounded to whole llamas, so a few can go missing.
    expect(Math.abs(llamas - commits / perLlama)).toBeLessThan(months.length);
  });

  it('always says TinaCMS or TinaCloud, never just Tina', () => {
    expect(JSON.stringify(page).match(/\bTina\b/)).toBeNull();
  });

  it('shows the working for every llama card', () => {
    for (const { workings, sourceUrl } of cards.cards) {
      expect(workings.length).toBeGreaterThan(2);
      expect(sourceUrl).toMatch(/^https:/);
    }
  });

  it('puts every event on a point that exists', () => {
    for (const { points, events } of ofType('crossover')) {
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
        expect(parseNumbers(day.hours)).toHaveLength(24);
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

  it('keeps the whole crowd on screen, and draws the front row bigger', () => {
    const crowd = crowdSpots(100, 20);
    expect(crowd).toHaveLength(100);
    for (const { x, y } of crowd) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeLessThanOrEqual(100);
    }
    expect(crowd[99].scale).toBeGreaterThan(crowd[0].scale);
  });

  it('counts square letters as wider', () => {
    expect(textUnits('Hola')).toBe(4);
    expect(textUnits('你好')).toBeGreaterThan(3);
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
    expect(parseNumbers('1, 2,3')).toEqual([1, 2, 3]);
    expect(formatHour(0)).toBe('12 am');
    expect(formatHour(14)).toBe('2 pm');
  });
});
