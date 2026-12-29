import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { formatChange, formatValue, percentOf } from './format';

const PAGES = join(process.cwd(), 'content/main');
const files = readdirSync(PAGES).filter((file) =>
  /^wrapped-\d{4}\.json$/.test(file),
);

describe.each(files)('%s', (file) => {
  const page = JSON.parse(readFileSync(join(PAGES, file), 'utf8'));
  const stats = page.blocks.filter((b) => b._template === 'wrappedStat');
  const visuals = stats.flatMap((stat) => stat.visuals);
  const ofType = (type: string) => visuals.filter((v) => v._template === type);

  it('has stats, each with a chart', () => {
    expect(stats.length).toBeGreaterThan(0);
    for (const stat of stats) {
      expect(stat.visuals.length).toBeGreaterThan(0);
    }
  });

  it('says who every stat counts, and when', () => {
    for (const stat of stats) {
      expect(stat.whoCounted).toBeTruthy();
      expect(stat.period).toBeTruthy();
    }
  });

  it('gives every chart a takeaway', () => {
    for (const visual of visuals) {
      expect(visual.takeaway).toBeTruthy();
    }
  });

  it('draws 100 marks in every “out of 100” chart', () => {
    for (const { groups } of ofType('outOfHundred')) {
      expect(groups.reduce((sum, group) => sum + group.value, 0)).toBe(100);
    }
  });

  it('puts every event on a point that exists', () => {
    for (const { points, events } of ofType('trend')) {
      const labels = points.map((point) => point.label);
      for (const event of events ?? []) {
        expect(labels).toContain(event.at);
      }
    }
  });

  it('ranks places and languages from biggest to smallest', () => {
    const lists = [
      ...ofType('ranking').map((v) => v.ranks),
      ...ofType('globe').map((v) => v.places),
    ];
    for (const list of lists) {
      const values = list.map((item) => item.value);
      expect(values).toEqual([...values].sort((a, b) => b - a));
    }
  });
});

describe('format', () => {
  it('writes numbers the way a reader expects', () => {
    expect(formatValue(1334)).toBe('1,334');
    expect(formatValue(28, '%')).toBe('28%');
  });

  it('describes a change in points for shares and percent for counts', () => {
    expect(formatChange(23, 34, '%')).toBe('+11 points');
    expect(formatChange(18, 17, '%')).toBe('−1 point');
    expect(formatChange(15621, 29417)).toBe('+88%');
    expect(formatChange(5, 5, '%')).toBe('No change');
    expect(formatChange(0, 5)).toBe('');
  });

  it('draws bars in proportion', () => {
    expect(percentOf(50, 200)).toBe('25%');
    expect(percentOf(null, 200)).toBe('0%');
  });
});
