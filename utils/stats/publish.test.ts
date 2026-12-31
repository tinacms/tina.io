import {
  floorToSignificantFigures,
  publishCount,
  publishDistinct,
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
