import {
  columnPath,
  formatCompact,
  formatCount,
  formatMonth,
  formatWeekday,
  isWeekend,
  niceTicks,
} from './format';

describe('formatCompact', () => {
  it('writes numbers in full under 10,000, then in K and M', () => {
    expect(formatCompact(9876)).toBe('9,876');
    expect(formatCompact(45_678)).toBe('46K');
    expect(formatCompact(1_200_000)).toBe('1.2M');
    expect(formatCompact(2_000_000)).toBe('2M');
    expect(formatCompact(12_400_000)).toBe('12M');
  });
});

describe('formatCount', () => {
  it('adds a + to rounded-down counts', () => {
    expect(formatCount(1700, true)).toBe('1,700+');
    expect(formatCount(1700)).toBe('1,700');
  });
});

describe('dates', () => {
  it('reads ISO days in UTC', () => {
    expect(formatWeekday('2026-12-07')).toBe('Mon 7 Dec');
    expect(formatMonth('2027-01-04')).toBe('Jan 2027');
    expect(formatMonth('2026-12-07')).toBe('Dec');
    expect(isWeekend('2026-12-05')).toBe(true);
    expect(isWeekend('2026-12-07')).toBe(false);
  });
});

describe('niceTicks', () => {
  it('steps from zero to just past the maximum', () => {
    expect(niceTicks(205)).toEqual([0, 100, 200, 300]);
    expect(niceTicks(1450)).toEqual([0, 500, 1000, 1500]);
    expect(niceTicks(58_000)).toEqual([0, 20_000, 40_000, 60_000]);
  });

  it('copes with an empty series', () => {
    expect(niceTicks(0)).toEqual([0, 1]);
  });
});

describe('columnPath', () => {
  it('rounds only the top corners, and never more than the column allows', () => {
    expect(columnPath(0, 10, 20, 30)).toBe(
      'M0,40V14Q0,10 4,10H16Q20,10 20,14V40Z',
    );
    expect(columnPath(0, 10, 4, 2)).toContain('V12');
  });
});
