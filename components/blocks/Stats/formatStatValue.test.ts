import { formatStatValue } from './formatStatValue';

describe('formatStatValue', () => {
  it('shows rounded counts with a plus and reads them as "at least"', () => {
    expect(
      formatStatValue({ value: 1200, unit: 'count', atLeast: true }),
    ).toEqual({ text: '1,200+', spoken: 'at least 1,200' });
  });

  it('shows exact counts as they are', () => {
    expect(
      formatStatValue({ value: 123456, unit: 'count', atLeast: false }),
    ).toEqual({ text: '123,456', spoken: '123,456' });
  });

  it('shows percentages', () => {
    expect(
      formatStatValue({ value: 73, unit: 'percent', atLeast: false }).text,
    ).toBe('73%');
  });

  it('shows a dash when there is no figure', () => {
    expect(
      formatStatValue({ value: null, unit: 'count', atLeast: true }).text,
    ).toBe('—');
  });
});
