import {
  monthGrid,
  previousMonth,
  addDays,
  weekdayOf,
  addOneMonth,
  dayOfMonthIn,
  nextMonth,
  startOfNextMonth,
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

describe('nextMonth', () => {
  it('moves to the next month, across the year end', () => {
    expect(nextMonth('2026-11')).toBe('2026-12');
    expect(nextMonth('2026-12')).toBe('2027-01');
  });
});

describe('dayOfMonthIn', () => {
  it('keeps the day when the month has it', () => {
    expect(dayOfMonthIn('2026-12', 5)).toBe('2026-12-05');
  });

  it('moves to the last day of shorter months', () => {
    expect(dayOfMonthIn('2026-04', 31)).toBe('2026-04-30');
    expect(dayOfMonthIn('2027-02', 30)).toBe('2027-02-28');
    expect(dayOfMonthIn('2028-02', 31)).toBe('2028-02-29');
  });
});

describe('addOneMonth', () => {
  it('adds one month, clamped to the end of the month', () => {
    expect(addOneMonth('2026-12-05')).toBe('2027-01-05');
    expect(addOneMonth('2027-01-31')).toBe('2027-02-28');
    expect(addOneMonth('2028-01-31')).toBe('2028-02-29');
  });
});

describe('startOfNextMonth', () => {
  it('gives the first day of the following month', () => {
    expect(startOfNextMonth('2026-12-15')).toBe('2027-01-01');
    expect(startOfNextMonth('2027-02-28')).toBe('2027-03-01');
  });
});

describe('daysBetween', () => {
  it('counts days, including across a daylight saving change', () => {
    expect(daysBetween('2026-12-15', '2027-01-05')).toBe(21);
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-12-15', '2026-12-10')).toBe(-5);
  });
});

describe('addDays and weekdayOf', () => {
  it('moves across months and years', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('counts Monday as 0 and Sunday as 6', () => {
    expect(weekdayOf('2026-12-14')).toBe(0);
    expect(weekdayOf('2026-12-20')).toBe(6);
  });
});

describe('monthGrid', () => {
  it('starts on the Monday before the 1st and covers 6 weeks', () => {
    // 01-12-2026 is a Tuesday.
    const grid = monthGrid('2026-12');
    expect(grid).toHaveLength(42);
    expect(grid[0]).toEqual({ date: '2026-11-30', inMonth: false });
    expect(grid[1]).toEqual({ date: '2026-12-01', inMonth: true });
    expect(grid.filter((d) => d.inMonth)).toHaveLength(31);
    expect(grid.at(-1)?.date).toBe('2027-01-10');
  });

  it('starts on the 1st when the month begins on a Monday', () => {
    expect(monthGrid('2026-06')[0]?.date).toBe('2026-06-01');
  });

  it('handles February in a leap year', () => {
    expect(monthGrid('2028-02').filter((d) => d.inMonth)).toHaveLength(29);
  });
});

describe('previousMonth', () => {
  it('goes back across the year', () => {
    expect(previousMonth('2027-01')).toBe('2026-12');
    expect(previousMonth('2026-12')).toBe('2026-11');
  });
});
