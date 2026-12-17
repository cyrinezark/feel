import {
  EMPTY_HEALTH,
  firstEvents,
  lastNight,
  nightsFrom,
  periodStarts,
  readCalendar,
  readHealthData,
  stepsByDay,
  trainedDays,
  trim,
  weekAverage,
} from '..';

const seg = (start: string, end: string, asleep = true) => ({ start, end, asleep });

describe('nights from sleep segments (spec 034)', () => {
  it('joins the segments of one night across midnight, dated on the morning', () => {
    const nights = nightsFrom([
      seg('2026-12-15T23:10', '2026-12-16T07:00', false), // in bed
      seg('2026-12-15T23:30', '2026-12-16T03:00'),
      seg('2026-12-16T03:20', '2026-12-16T06:50'),
    ]);
    expect(nights).toEqual([{ date: '2026-12-16', bed: 1390, wake: 420, asleep: 210 + 210 }]);
  });

  it('counts time once when two sources report the same night', () => {
    const [n] = nightsFrom([
      seg('2026-12-15T23:00', '2026-12-16T07:00'),
      seg('2026-12-15T23:30', '2026-12-16T06:30'),
    ]);
    expect(n?.asleep).toBe(480);
  });

  it('uses time in bed when nothing says asleep, and leaves naps out', () => {
    const nights = nightsFrom([
      seg('2026-12-16T14:00', '2026-12-16T14:40'),
      seg('2026-12-16T23:00', '2026-12-17T06:00', false),
      seg('bad', '2026-12-17T06:00'),
    ]);
    expect(nights).toEqual([{ date: '2026-12-17', bed: 1380, wake: 360, asleep: 420 }]);
  });

  it('keeps the longest block when two end on the same morning', () => {
    const nights = nightsFrom([
      seg('2026-12-16T00:00', '2026-12-16T02:30'),
      seg('2026-12-16T06:00', '2026-12-16T11:00'),
    ]);
    expect(nights).toHaveLength(1);
    expect(nights[0]?.asleep).toBe(300);
  });

  it('finds last night and a week average from 3 nights on', () => {
    const night = (date: string, asleep: number) => ({ date, bed: 1380, wake: 420, asleep });
    const list = [night('2026-12-14', 400), night('2026-12-15', 420)];
    expect(lastNight(list, '2026-12-15')?.asleep).toBe(420);
    expect(lastNight(list, '2026-12-16')).toBeNull();
    expect(weekAverage(list, '2026-12-16')).toBeNull();
    expect(
      weekAverage([...list, night('2026-12-16', 440), night('2026-12-01', 100)], '2026-12-16'),
    ).toBe(420);
  });
});

describe('watch workouts, steps and periods (spec 034)', () => {
  it('counts a day as trained from 15 minutes of workouts', () => {
    expect(
      trainedDays([
        { date: '2026-12-15', minutes: 10 },
        { date: '2026-12-15', minutes: 10 },
        { date: '2026-12-16', minutes: 5 },
        { date: '2026-12-14', minutes: 45 },
      ]),
    ).toEqual(['2026-12-14', '2026-12-15']);
  });

  it('finds the first day of each period', () => {
    expect(periodStarts(['2026-11-18', '2026-11-17', '2026-11-19', '2026-12-16', 'nope'])).toEqual([
      '2026-11-17',
      '2026-12-16',
    ]);
  });

  it('adds steps of the same day', () => {
    expect(
      stepsByDay([
        { date: '2026-12-16', count: 1200.4 },
        { date: '2026-12-16', count: 800 },
        { date: 'x', count: 3 },
      ]),
    ).toEqual({
      '2026-12-16': 2000,
    });
  });

  it('keeps 60 days', () => {
    const data = {
      ...EMPTY_HEALTH,
      nights: [{ date: '2026-09-01', bed: 0, wake: 400, asleep: 400 }],
      steps: { '2026-09-01': 3, '2026-12-16': 4 },
      workouts: [{ date: '2026-09-01', minutes: 30 }],
    };
    const kept = trim(data, '2026-12-16');
    expect(kept.nights).toEqual([]);
    expect(kept.steps).toEqual({ '2026-12-16': 4 });
    expect(kept.workouts).toEqual([]);
  });

  it('reads saved data and drops what is damaged', () => {
    expect(
      readHealthData({
        nights: [{ date: '2026-12-16', bed: 1380, wake: 420, asleep: 420 }, { date: 'x' }],
        steps: { '2026-12-16': 10, bad: 3 },
        workouts: [{ date: '2026-12-16', minutes: 30 }, 'x'],
        periodStarts: ['2026-12-01', 4],
        syncedAt: 'now',
      }),
    ).toEqual({
      nights: [{ date: '2026-12-16', bed: 1380, wake: 420, asleep: 420 }],
      steps: { '2026-12-16': 10 },
      workouts: [{ date: '2026-12-16', minutes: 30 }],
      periodStarts: ['2026-12-01'],
      syncedAt: 'now',
    });
    expect(readHealthData(null)).toEqual(EMPTY_HEALTH);
  });
});

describe('calendar days (spec 034)', () => {
  it('keeps the first timed event of each day, never all-day ones', () => {
    const first = firstEvents(
      [
        { start: '2026-12-17T10:00', allDay: false },
        { start: '2026-12-17T08:30', allDay: false },
        { start: '2026-12-18T00:00', allDay: true },
        { start: '2027-03-01T09:00', allDay: false },
      ],
      '2026-12-16',
      3,
    );
    expect(first).toEqual({ '2026-12-16': null, '2026-12-17': 510, '2026-12-18': null });
  });

  it('reads saved calendar days', () => {
    expect(
      readCalendar({
        first: { '2026-12-17': 510, '2026-12-18': null, x: 3, '2026-12-19': 9999 },
        syncedAt: 's',
      }),
    ).toEqual({
      first: { '2026-12-17': 510, '2026-12-18': null },
      syncedAt: 's',
    });
    expect(readCalendar(3).first).toEqual({});
  });
});
