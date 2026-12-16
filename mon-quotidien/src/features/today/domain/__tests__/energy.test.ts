import { dayEnergy, dayShare, energyAt, energyCurve } from '../energy';

const at = (h: number, m = 0) => h * 60 + m;

describe('dayEnergy (spec 031, criterion 2)', () => {
  it('plans the day of someone up at 07:00', () => {
    expect(dayEnergy(at(7))).toEqual({
      focus: at(10),
      dip: at(14),
      secondWind: at(17),
      bed: at(23),
    });
  });

  it('goes past midnight for a late riser', () => {
    expect(dayEnergy(at(11, 30)).bed).toBe(at(3, 30));
  });
});

describe('energyAt', () => {
  it('is highest at the focus time and lower at the dip', () => {
    expect(energyAt(3 * 60)).toBeGreaterThan(energyAt(7 * 60));
    expect(energyAt(10 * 60)).toBeGreaterThan(energyAt(7 * 60));
    expect(energyAt(3 * 60)).toBeGreaterThan(energyAt(10 * 60));
  });

  it('stays between 0 and 1', () => {
    for (let m = 0; m <= 16 * 60; m += 30) {
      expect(energyAt(m)).toBeGreaterThanOrEqual(0);
      expect(energyAt(m)).toBeLessThanOrEqual(1);
    }
  });
});

describe('energyCurve', () => {
  it('samples the awake day from start to end', () => {
    const curve = energyCurve(5);
    expect(curve).toHaveLength(5);
    expect(curve[0]?.[0]).toBe(0);
    expect(curve[4]?.[0]).toBe(1);
    expect(energyCurve(1)).toEqual([[0, energyAt(0)]]);
  });
});

describe('dayShare', () => {
  it('places now in the awake day', () => {
    expect(dayShare(at(7), at(15))).toBe(0.5);
    expect(dayShare(at(7), at(7))).toBe(0);
    expect(dayShare(at(7), at(23, 30))).toBe(1);
  });
});
