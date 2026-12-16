import {
  addStart,
  cycleToday,
  learnedLength,
  pastCycles,
  phaseDays,
  phaseOf,
  readStarts,
  readSymptomLog,
  toggleSymptom,
} from '../cycle';

describe('phases (spec 008)', () => {
  it('places ovulation about 14 days before the next period', () => {
    expect(phaseDays(28)).toEqual({
      period: [1, 5],
      follicular: [6, 12],
      ovulation: [13, 15],
      luteal: [16, 28],
    });
    expect(phaseDays(35).ovulation).toEqual([20, 22]);
  });

  it('names the phase of a day', () => {
    expect(phaseOf(3, 28)).toBe('period');
    expect(phaseOf(10, 28)).toBe('follicular');
    expect(phaseOf(14, 28)).toBe('ovulation');
    expect(phaseOf(19, 28)).toBe('luteal');
  });
});

describe('cycleToday', () => {
  it('counts the day from the last period start (27-11-2026 → day 20 on 16-12-2026)', () => {
    expect(cycleToday('2026-11-27', 28, '2026-12-16')).toEqual({
      day: 20,
      phase: 'luteal',
      untilPeriod: 9,
      late: false,
    });
  });

  it('keeps counting when the period is late, gently', () => {
    expect(cycleToday('2026-11-10', 28, '2026-12-16')).toMatchObject({
      day: 37,
      late: true,
      untilPeriod: 0,
    });
  });

  it('says nothing before the start date', () => {
    expect(cycleToday('2026-12-20', 28, '2026-12-16')).toBeNull();
  });
});

describe('learning from logged starts', () => {
  it('averages the gaps of the last cycles and ignores impossible ones', () => {
    expect(learnedLength(['2026-09-01', '2026-09-30', '2026-10-28', '2026-11-27'])).toBe(29);
    expect(learnedLength(['2026-11-01', '2026-11-05'])).toBeNull();
    expect(learnedLength(['2026-11-27'])).toBeNull();
  });

  it('lists past cycles, newest first', () => {
    expect(pastCycles(['2026-10-28', '2026-09-30', '2026-11-27'])).toEqual([
      { start: '2026-10-28', length: 30 },
      { start: '2026-09-30', length: 28 },
    ]);
  });

  it('adds a start once and reads saved starts safely', () => {
    expect(addStart(['2026-11-27'], '2026-11-27')).toEqual(['2026-11-27']);
    expect(readStarts(['2026-11-27', 3, 'x'])).toEqual(['2026-11-27']);
    expect(readStarts(null)).toEqual([]);
  });
});

describe('symptoms', () => {
  it('notes and un-notes a symptom for a day', () => {
    const one = toggleSymptom({}, '2026-12-16', 'cramps');
    expect(one).toEqual({ '2026-12-16': ['cramps'] });
    expect(toggleSymptom(one, '2026-12-16', 'cramps')).toEqual({});
  });

  it('reads a saved log and drops unknown symptoms', () => {
    expect(readSymptomLog({ '2026-12-16': ['cramps', 'nonsense'], bad: ['tired'] })).toEqual({
      '2026-12-16': ['cramps'],
    });
    expect(readSymptomLog([])).toEqual({});
  });
});
