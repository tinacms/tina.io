import {
  floorToSignificantFigures,
  publishBreakdown,
  publishCount,
  publishDistinct,
  publishSeries,
  publishShare,
} from './publish';

describe('floorToSignificantFigures', () => {
  it('rounds down to two significant figures', () => {
    expect(floorToSignificantFigures(1234)).toBe(1200);
    expect(floorToSignificantFigures(45678)).toBe(45000);
    expect(floorToSignificantFigures(99)).toBe(99);
    expect(floorToSignificantFigures(6789.9)).toBe(6700);
  });

  it('never rounds up', () => {
    expect(floorToSignificantFigures(1999)).toBe(1900);
  });
});

describe('publishCount', () => {
  it('hides counts under 50', () => {
    expect(publishCount(49)).toBeNull();
    expect(publishCount(50)).toBe(50);
  });

  it('hides missing values', () => {
    expect(publishCount(null)).toBeNull();
    expect(publishCount(undefined)).toBeNull();
    expect(publishCount(Number.NaN)).toBeNull();
  });
});

describe('publishShare', () => {
  it('gives a whole percentage', () => {
    expect(publishShare(150, 200)).toBe(75);
  });

  it('hides a share of fewer than 50', () => {
    expect(publishShare(10, 49)).toBeNull();
    expect(publishShare(null, 100)).toBeNull();
  });
});

describe('publishDistinct', () => {
  it('publishes the exact count when the population is big enough', () => {
    expect(publishDistinct(21, 1234)).toBe(21);
  });

  it('hides it when the population is under 50', () => {
    expect(publishDistinct(3, 12)).toBeNull();
  });
});

describe('publishBreakdown', () => {
  const label = (key: string) => key.toUpperCase();

  it('names parts of 50 or more and folds the rest into Other', () => {
    expect(
      publishBreakdown(
        [
          { key: 'a', count: 600 },
          { key: 'b', count: 300 },
          { key: 'c', count: 49 },
          { key: 'd', count: 51 },
        ],
        1000,
        { label },
      ),
    ).toEqual([
      { id: 'a', label: 'A', share: 60 },
      { id: 'b', label: 'B', share: 30 },
      { id: 'd', label: 'D', share: 5 },
      { id: 'other', label: 'Other', share: 5 },
    ]);
  });

  it('folds parts with no label or no key', () => {
    expect(
      publishBreakdown(
        [
          { key: '', count: 500 },
          { key: 'x', count: 500 },
        ],
        1000,
        { label: (key) => (key === 'x' ? null : key), otherLabel: 'Rest' },
      ),
    ).toEqual([{ id: 'other', label: 'Rest', share: 100 }]);
  });

  it('keeps at most maxNamed parts, biggest first', () => {
    const slices = publishBreakdown(
      [
        { key: 'small', count: 100 },
        { key: 'big', count: 800 },
      ],
      1000,
      { label, maxNamed: 1 },
    );
    expect(slices?.map((slice) => slice.id)).toEqual(['big', 'other']);
  });

  it('publishes nothing when the whole is under 50', () => {
    expect(publishBreakdown([{ key: 'a', count: 40 }], 49, { label })).toBe(
      null,
    );
  });
});

describe('publishSeries', () => {
  it('rounds each day down and hides days under 50', () => {
    expect(
      publishSeries([
        { date: '2026-12-01', count: 205 },
        { date: '2026-12-02', count: 49 },
        { date: '2026-12-03', count: null },
      ]),
    ).toEqual([
      { date: '2026-12-01', value: 200 },
      { date: '2026-12-02', value: null },
      { date: '2026-12-03', value: null },
    ]);
  });
});
