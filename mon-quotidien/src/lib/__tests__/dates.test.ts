import {
  daysBetween,
  formatDate,
  formatMonth,
  isIsoDate,
  monthOf,
  parseDate,
  todayIso,
} from '../dates';

describe('isIsoDate', () => {
  it('accepts a real internal YYYY-MM-DD date', () => {
    expect(isIsoDate('2026-12-15')).toBe(true);
    expect(isIsoDate('2028-02-29')).toBe(true);
  });

  it('rejects other formats and impossible days', () => {
    expect(isIsoDate('15-12-2026')).toBe(false);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-13-01')).toBe(false);
  });
});

describe('todayIso', () => {
  it('gives the local date, not UTC', () => {
    // 15 December at 00:30 local time: toISOString could say the 14th.
    expect(todayIso(new Date(2026, 11, 15, 0, 30))).toBe('2026-12-15');
  });
});

describe('formatDate / formatMonth', () => {
  it('shows dates as DD-MM-YYYY', () => {
    expect(formatDate('2026-12-15')).toBe('15-12-2026');
    expect(formatDate('2027-01-05')).toBe('05-01-2027');
  });

  it('shows months as MM-YYYY', () => {
    expect(formatMonth('2026-12')).toBe('12-2026');
  });
});

describe('parseDate', () => {
  it.each([
    ['15-12-2026', '2026-12-15'],
    ['05-01-2027', '2027-01-05'],
    ['5-1-2027', '2027-01-05'],
    ['15/12/2026', '2026-12-15'],
    ['15.12.2026', '2026-12-15'],
    [' 29-02-2028 ', '2028-02-29'],
  ])('reads "%s" as %s', (input, expected) => {
    expect(parseDate(input)).toBe(expected);
  });

  it.each(['', '2026-12-15', '31-04-2026', '29-02-2027', '00-01-2026', '15-13-2026', 'abc'])(
    'rejects "%s"',
    (input) => {
      expect(parseDate(input)).toBeNull();
    },
  );

  it('round-trips with formatDate', () => {
    expect(parseDate(formatDate('2026-12-15'))).toBe('2026-12-15');
  });
});

describe('monthOf', () => {
  it('extracts the month', () => {
    expect(monthOf('2026-12-15')).toBe('2026-12');
  });
});

describe('daysBetween', () => {
  it('counts days, including across a daylight saving change', () => {
    expect(daysBetween('2026-12-15', '2027-01-05')).toBe(21);
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-12-15', '2026-12-10')).toBe(-5);
  });
});
