import {
  changeWeight,
  EMPTY_GYM,
  formatKg,
  monthCount,
  nextGymDay,
  readGym,
  toggleDay,
  toggleDone,
  updateSession,
  weekCount,
  weekMarks,
  weekStart,
} from '../gym';

// Wednesday 16-12-2026; Monday is 14-12-2026.
const today = '2026-12-16';
const plan = { ...EMPTY_GYM, days: [true, false, true, false, true, false, false] };

describe('the week (spec 011)', () => {
  it('starts on Monday', () => {
    expect(weekStart(today)).toBe('2026-12-14');
    expect(weekStart('2026-12-20')).toBe('2026-12-14');
  });

  it('marks trained, planned and rest days, never "missed" (spec 033)', () => {
    const gym = { ...plan, done: ['2026-12-15'] };
    expect(weekMarks(gym, today).map((d) => d.mark)).toEqual([
      'rest',
      'done',
      'planned',
      'rest',
      'planned',
      'rest',
      'rest',
    ]);
    expect(weekCount(gym, today)).toEqual({ done: 1, planned: 3 });
  });

  it('finds the next planned day not yet trained', () => {
    expect(nextGymDay(plan, today)).toBe(today);
    expect(nextGymDay(toggleDone(plan, today), today)).toBe('2026-12-18');
    expect(nextGymDay(EMPTY_GYM, today)).toBeNull();
  });

  it('counts the month and toggles a trained day', () => {
    const gym = toggleDone(toggleDone({ ...plan, done: ['2026-11-30'] }, '2026-12-01'), today);
    expect(monthCount(gym, today)).toBe(2);
    expect(toggleDone(gym, today).done).toEqual(['2026-11-30', '2026-12-01']);
  });

  it('turns a planned day on and off', () => {
    expect(toggleDay(EMPTY_GYM, 3).days[3]).toBe(true);
  });
});

describe('weights and sessions', () => {
  it('moves in 2.5 kg steps and never below zero', () => {
    expect(changeWeight(40_000, 1)).toBe(42_500);
    expect(changeWeight(2_000, -1)).toBe(0);
    expect(formatKg(42_500)).toBe('42.5 kg');
    expect(formatKg(40_000)).toBe('40 kg');
  });

  it('changes one session only', () => {
    const gym = {
      ...EMPTY_GYM,
      sessions: [
        { id: 'a', name: 'Legs', exercises: [] },
        { id: 'b', name: 'Arms', exercises: [] },
      ],
    };
    const renamed = updateSession(gym, 'b', (s) => ({ ...s, name: 'Upper body' }));
    expect(renamed.sessions.map((s) => s.name)).toEqual(['Legs', 'Upper body']);
  });

  it('reads saved data safely', () => {
    expect(readGym(null)).toEqual(EMPTY_GYM);
    const gym = readGym({
      days: [true, false, false, false, false, false, false],
      sessions: [
        {
          id: 's',
          name: 'Legs',
          exercises: [{ id: 'e', name: 'Squat', sets: 99, grams: 40_000 }, 3],
        },
        'x',
      ],
      done: ['2026-12-15', 'nope', '2026-12-15'],
    });
    expect(gym.days[0]).toBe(true);
    expect(gym.sessions[0]?.exercises).toEqual([
      { id: 'e', name: 'Squat', sets: 3, reps: 10, grams: 40_000 },
    ]);
    expect(gym.done).toEqual(['2026-12-15']);
  });
});
