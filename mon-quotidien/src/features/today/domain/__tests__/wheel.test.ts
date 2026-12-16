import { wheelOffset, wheelOpacity } from '../wheel';

describe('wheelOffset (spec 031, criterion 1)', () => {
  it('puts the next part on the right and the last part on the left', () => {
    expect([0, 1, 2].map((i) => wheelOffset(i, 0, 3))).toEqual([0, 1, -1]);
  });

  it('keeps the current part in the middle wherever it is', () => {
    expect([0, 1, 2].map((i) => wheelOffset(i, 2, 3))).toEqual([1, -1, 0]);
  });

  it('follows the finger between two parts', () => {
    expect(wheelOffset(1, 0.5, 3)).toBeCloseTo(0.5);
    expect(wheelOffset(0, 0.5, 3)).toBeCloseTo(-0.5);
  });

  it('spreads 8 parts on both sides', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((i) => wheelOffset(i, 0, 8))).toEqual([
      0, 1, 2, 3, -4, -3, -2, -1,
    ]);
  });

  it('copes with an empty wheel', () => {
    expect(wheelOffset(0, 0, 0)).toBe(0);
  });
});

describe('wheelOpacity', () => {
  it('shows neighbours and hides the far side, where parts jump across', () => {
    expect(wheelOpacity(0, 3)).toBe(1);
    expect(wheelOpacity(1, 3)).toBe(1);
    expect(wheelOpacity(-1.25, 3)).toBeCloseTo(0.5);
    expect(wheelOpacity(1.5, 3)).toBe(0);
  });

  it('shows at most two parts on each side of a big wheel', () => {
    expect(wheelOpacity(2, 8)).toBe(1);
    expect(wheelOpacity(3, 8)).toBe(0);
  });
});
