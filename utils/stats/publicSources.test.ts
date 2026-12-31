import { sumIntoWeeks } from './publicSources';

const days = (values: (number | null)[]) =>
  values.map((value, i) => ({
    date: `2026-12-${String(i + 1).padStart(2, '0')}`,
    value,
  }));

describe('sumIntoWeeks', () => {
  it('sums whole weeks ending on the last day and drops a part-week at the start', () => {
    const weeks = sumIntoWeeks(
      days([5, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2]),
    );
    expect(weeks).toEqual([
      { date: '2026-12-02', value: 7 },
      { date: '2026-12-09', value: 14 },
    ]);
  });

  it('leaves a week empty when one of its days is missing', () => {
    expect(sumIntoWeeks(days([1, 1, 1, null, 1, 1, 1]))).toEqual([
      { date: '2026-12-01', value: null },
    ]);
  });
});
