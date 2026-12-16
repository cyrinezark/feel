import { mixColors, withAlpha } from '../colors';

describe('mixColors', () => {
  it('mixes 30% of the hero colour into the dark page (spec 031, criterion 5)', () => {
    expect(mixColors('#590D22', '#0E0809', 0.3)).toBe('#250A11');
  });

  it('keeps the base at 0% and the colour at 100%', () => {
    expect(mixColors('#590D22', '#FFFFFF', 0)).toBe('#FFFFFF');
    expect(mixColors('#590d22', '#FFFFFF', 1)).toBe('#590D22');
  });

  it('refuses anything that is not #RRGGBB', () => {
    expect(() => mixColors('red', '#FFFFFF', 0.5)).toThrow();
  });
});

describe('withAlpha', () => {
  it('adds an alpha channel', () => {
    expect(withAlpha('#1c1013', 0.6)).toBe('#1C101399');
    expect(withAlpha('#1C1013', 2)).toBe('#1C1013FF');
  });
});
