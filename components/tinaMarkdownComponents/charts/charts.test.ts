import { niceTicks, showsOnPhone, spread } from './scale';

describe('niceTicks', () => {
  it('starts at 0 and reaches the highest value in round steps', () => {
    expect(niceTicks(73)).toEqual([0, 20, 40, 60, 80]);
    expect(niceTicks(28)).toEqual([0, 10, 20, 30]);
    expect(niceTicks(1334)).toEqual([0, 500, 1000, 1500]);
  });

  it('still has an axis when there is nothing on it', () => {
    expect(niceTicks(0)).toEqual([0, 1]);
  });
});

describe('spread', () => {
  it('leaves labels alone when there is room', () => {
    expect(spread([73, 17], 20)).toEqual([73, 17]);
  });

  it('moves close labels apart without swapping them', () => {
    expect(spread([48, 44], 20)).toEqual([56, 36]);
    expect(spread([44, 48], 20)).toEqual([36, 56]);
  });
});

describe('showsOnPhone', () => {
  it('keeps the first and last labels, and never two in a row', () => {
    for (const count of [10, 11, 12]) {
      const shown = Array.from({ length: count }, (_, i) => i).filter((i) =>
        showsOnPhone(i, count),
      );
      expect(shown[0]).toBe(0);
      expect(shown[shown.length - 1]).toBe(count - 1);
      expect(
        shown.every((index, i) => i === 0 || index - shown[i - 1] > 1),
      ).toBe(true);
    }
  });
});
