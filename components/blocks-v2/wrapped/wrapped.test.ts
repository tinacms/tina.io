import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { getDocId } from '../../../utils/getDocIds';
import { formatHour, formatValue, parseNumbers, percentOf } from './format';
import { crowdSpots, phoneWidth, skySpots, textUnits } from './geometry';
import { extremes, llamasIn } from './herd/formations';
import { HEIGHT_PER_RADIUS } from './herd/llama';
import { pour } from './herd/pour';
import { HERD_SHAPES } from './herd/shapes';
import { countryAt, type Outline } from './scenes/outlines';

const PAGES = join(process.cwd(), 'content/main');
const files = readdirSync(PAGES).filter((file) =>
  /^wrapped-\d{4}\.json$/.test(file),
);

/** The rig needs a browser, so the clip ids are read from its source files. */
const drawnClips = () => {
  const rig = join(process.cwd(), 'components/ui/tina');
  return [rig, join(rig, 'countries')].flatMap((folder) =>
    readdirSync(folder)
      .filter((file) => file.endsWith('.js'))
      .flatMap((file) =>
        Array.from(
          readFileSync(join(folder, file), 'utf8').matchAll(
            /^ {2}id: '(\w+)'/gm,
          ),
          ([, id]) => id,
        ),
      ),
  );
};

describe.each(files)('%s', (file) => {
  const page = JSON.parse(readFileSync(join(PAGES, file), 'utf8'));
  const stats = page.blocks.filter((b) => b._template === 'wrappedStat');
  const scenes = stats.flatMap((stat) => stat.scene);
  const ofType = (type: string) => scenes.filter((s) => s._template === type);
  const [hero] = page.blocks.filter((b) => b._template === 'wrappedHero');
  const [cards] = page.blocks.filter((b) => b._template === 'wrappedCards');
  const [thanks] = page.blocks.filter((b) => b._template === 'wrappedThanks');
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  it('tells every stat with its own scene', () => {
    expect(stats.length).toBeGreaterThan(0);
    expect(scenes).toHaveLength(stats.length);
    const kinds = scenes.map((scene) => scene._template);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('gives every country a llama scene that is drawn', () => {
    const [planet] = ofType('planet');
    const clips = planet.places.map((place) => place.clip);
    expect(new Set(clips).size).toBe(clips.length);
    expect(drawnClips()).toEqual(expect.arrayContaining(clips));
  });

  it('can find every country from its pin', () => {
    const outlines: Outline[] = JSON.parse(
      readFileSync(join(process.cwd(), 'public/country-outlines.json'), 'utf8'),
    );
    const [planet] = ofType('planet');
    const found = planet.places.map(({ latitude, longitude }) =>
      countryAt(outlines, longitude, latitude),
    );
    expect(found).not.toContain(undefined);
    expect(new Set(found).size).toBe(planet.places.length);
  });

  it('ranks the countries in order', () => {
    const [planet] = ofType('planet');
    const ranks = planet.places.map(({ rank }, i) => rank ?? i + 1);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('says where every stat comes from, who it counts, and when', () => {
    for (const stat of [hero.firstStat, ...stats]) {
      expect(stat.source).toBeTruthy();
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
        race: scene.rows?.find((row) => row.highlight)?.after,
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

  it('says how far apart the quietest and busiest months are', () => {
    const { months, takeaway } = hero.firstStat;
    const { quietest, busiest } = extremes(months);
    const more = months[busiest].perDay / months[quietest].perDay - 1;
    expect(takeaway).toContain(`${Math.round(more * 100)}%`);
  });

  it('sends every number to its own part of the article', () => {
    const urls = [
      hero.firstStat.articleUrl,
      ...stats.map((stat) => stat.articleUrl),
      ...cards.cards.map((card) => card.linkUrl),
    ];
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) {
      const [path, heading] = url.split('#');
      const article = readFileSync(
        join(process.cwd(), `content${path}.mdx`),
        'utf8',
      );
      const headings = Array.from(article.matchAll(/^#+ (.+)$/gm));
      expect(headings.map(([, text]) => getDocId(text))).toContain(heading);
    }
  });

  it('thanks people for the same totals the page showed them', () => {
    const totals = Object.fromEntries(
      thanks.totals.map(({ what, value }) => [what, formatValue(value)]),
    );
    const [planet] = stats.filter((s) => s.scene[0]._template === 'planet');
    const [chorus] = ofType('chorus');
    expect(totals.commits).toBe(hero.firstStat.stat);
    expect(totals.countries).toBe(planet.stat);
    const more = stats.find((s) => s.scene[0] === chorus).detail;
    expect(more).toContain(`${Number(totals.languages) - 1} more languages`);
  });

  it('gives every total its own shape, and explains it in the article', () => {
    const shapes = thanks.totals.map(({ shape }) => shape);
    expect(new Set(shapes).size).toBe(shapes.length);
    expect(HERD_SHAPES).toEqual(expect.arrayContaining(shapes));
    const article = readFileSync(
      join(process.cwd(), `content${thanks.linkUrl}.mdx`),
      'utf8',
    );
    for (const { value, what } of thanks.totals) {
      expect(article).toContain(`${formatValue(value)} ${what}`);
    }
  });

  it('shows the maths on every llama card', () => {
    for (const { workings } of cards.cards) {
      expect(workings.length).toBeGreaterThan(2);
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

describe('pouring llamas into a cup', () => {
  const FULL_AT = 294;
  const FILL = 0.9;
  const SIZES = [
    { x: 0, y: 100, width: 290, height: 448 },
    { x: 0, y: 100, width: 150, height: 320 },
  ];
  const pourInto = (cup, count: number, side: 1 | -1 = 1) =>
    pour({
      count,
      fullAt: FULL_AT,
      fill: FILL,
      colour: '--data-lead',
      cup,
      corner: 36,
      side,
    });
  /** How high the llamas reach in each of a few strips across the cup. */
  const levels = (poses, cup, strips: number) =>
    Array.from({ length: strips }, (_, strip) => {
      const inStrip = poses.filter(
        ({ x }) => Math.floor(((x - cup.x) / cup.width) * strips) === strip,
      );
      const top = Math.min(...inStrip.map(({ y, r }) => y - r));
      return cup.y + cup.height - top;
    });
  const mean = (values: number[]) =>
    values.reduce((a, b) => a + b, 0) / values.length;

  const expectSettled = (llamas, cup, count: number) => {
    const poses = llamas.poses();
    const height = (count / FULL_AT) * FILL * cup.height;
    expect(poses).toHaveLength(count);
    // To within one llama, because the top of a pile of llamas isn't flat.
    expect(Math.abs(mean(levels(poses, cup, 8)) - height)).toBeLessThan(
      poses[0].r * HEIGHT_PER_RADIUS,
    );
    expect(Math.abs(llamas.tilt())).toBeLessThan(0.005);
    for (const { x } of poses) {
      expect(x).toBeGreaterThan(cup.x);
      expect(x).toBeLessThan(cup.x + cup.width);
    }
  };

  it('settles as high as its count when the pour is skipped', () => {
    const [desktop, phone] = SIZES;
    for (const [cup, count] of [
      [desktop, FULL_AT],
      [phone, 156],
    ] as const) {
      const llamas = pourInto(cup, count);
      llamas.playTo(1);
      expectSettled(llamas, cup, count);
    }
  });

  it('sloshes from side to side, then settles as high as its count', () => {
    const [cup] = SIZES;
    const llamas = pourInto(cup, 156);
    const higherSides = Array.from({ length: 40 }, (_, i) => {
      llamas.playTo(0.1 + i * 0.01);
      const [left, right] = levels(llamas.poses(), cup, 2);
      return Math.abs(right - left) > 10 ? Math.sign(right - left) : 0;
    }).filter(Boolean);
    const swings = higherSides.filter(
      (side, i) => i > 0 && side !== higherSides[i - 1],
    );
    expect(swings.length).toBeGreaterThan(1);
    llamas.playTo(1);
    expectSettled(llamas, cup, 156);
  });

  it('leaves them at all kinds of angles, like beans in a jar', () => {
    const [cup] = SIZES;
    const llamas = pourInto(cup, 156);
    llamas.playTo(1);
    const quarters = [0, 0, 0, 0];
    for (const { angle } of llamas.poses()) {
      const turn = angle / (2 * Math.PI);
      quarters[Math.floor((turn - Math.floor(turn)) * 4)] += 1;
    }
    expect(Math.min(...quarters)).toBeGreaterThan(156 / 8);
  });

  it('pours the same way every time it starts again', () => {
    const [cup] = SIZES;
    const llamas = pourInto(cup, 156);
    llamas.playTo(0.15);
    const first = llamas.poses();
    llamas.playTo(0);
    expect(llamas.poses()).toHaveLength(0);
    llamas.playTo(0.15);
    expect(llamas.poses()).toEqual(first);
  });
});
