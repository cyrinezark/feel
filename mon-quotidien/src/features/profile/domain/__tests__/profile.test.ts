import {
  adaptNote,
  clampCycleLength,
  DEFAULT_HEALTH,
  DEFAULT_PROFILE,
  moduleOn,
  offeredModules,
  readHealth,
  readProfile,
  isDetailed,
  shiftMinutes,
  stepSleepNeed,
  toggleDetailed,
} from '../profile';

describe('reading the saved profile', () => {
  it('falls back to defaults for missing or damaged fields, one by one', () => {
    expect(readProfile(null)).toEqual(DEFAULT_PROFILE);
    const profile = readProfile({
      done: true,
      name: '  Cyrine ',
      pronouns: 'she',
      wake: 'seven',
      workDays: [true],
      modules: { food: false, cycle: 'no' },
    });
    expect(profile.done).toBe(true);
    expect(profile.name).toBe('Cyrine');
    expect(profile.pronouns).toBe('she');
    expect(profile.wake).toBe(DEFAULT_PROFILE.wake);
    expect(profile.workDays).toEqual(DEFAULT_PROFILE.workDays);
    expect(profile.modules.food).toBe(false);
    expect(profile.modules.cycle).toBe(true);
  });

  it('reads health answers and keeps the cycle length in range', () => {
    expect(readHealth('x')).toEqual(DEFAULT_HEALTH);
    const health = readHealth({
      gender: 'nonBinary',
      cycle: 'yes',
      cycleLength: 60,
      lastPeriod: '2026-11-27',
      coffee: 'no',
      mindProfiles: ['adhd', 'bpd', 'unknown'],
    });
    expect(health.gender).toBe('nonBinary');
    expect(health.cycleLength).toBe(28);
    expect(health.lastPeriod).toBe('2026-11-27');
    expect(health.coffee).toBe('no');
    expect(health.mindProfiles).toEqual(['adhd', 'bpd']);
    expect(readHealth({ lastPeriod: '2026-02-30' }).lastPeriod).toBeNull();
  });
});

describe('modules', () => {
  it('offers the cycle only when the person has one or has not answered, never from gender', () => {
    expect(offeredModules({ ...DEFAULT_HEALTH, cycle: null })).toContain('cycle');
    expect(offeredModules({ ...DEFAULT_HEALTH, cycle: 'irregular', gender: 'man' })).toContain(
      'cycle',
    );
    expect(offeredModules({ ...DEFAULT_HEALTH, cycle: 'no', gender: 'woman' })).not.toContain(
      'cycle',
    );
  });

  it('is on only when turned on and offered', () => {
    const off = { ...DEFAULT_PROFILE, modules: { ...DEFAULT_PROFILE.modules, gym: false } };
    expect(moduleOn(off, DEFAULT_HEALTH, 'gym')).toBe(false);
    expect(moduleOn(DEFAULT_PROFILE, { ...DEFAULT_HEALTH, cycle: 'notSaid' }, 'cycle')).toBe(false);
    expect(moduleOn(DEFAULT_PROFILE, DEFAULT_HEALTH, 'money')).toBe(true);
  });
});

describe('small helpers', () => {
  it('keeps the cycle length between 20 and 45 days', () => {
    expect(clampCycleLength(10)).toBe(20);
    expect(clampCycleLength(50)).toBe(45);
    expect(clampCycleLength(29.6)).toBe(30);
  });

  it('moves a time and wraps round midnight', () => {
    expect(shiftMinutes(7 * 60, 15)).toBe(435);
    expect(shiftMinutes(10, -15)).toBe(24 * 60 - 5);
    expect(shiftMinutes(24 * 60 - 5, 15)).toBe(10);
  });

  it('explains what hormones and the cycle answer change', () => {
    const base = { gender: null, cycle: null, hormones: null };
    expect(adaptNote({ ...base, hormones: 'testosterone' })).toBe('testosterone');
    expect(adaptNote({ ...base, hormones: 'oestrogen' })).toBe('oestrogen');
    expect(adaptNote({ ...base, cycle: 'no' })).toBe('noCycle');
    expect(adaptNote({ ...base, gender: 'transMan' })).toBe('neutral');
    expect(adaptNote(base)).toBe('default');
  });
});

describe('light and detailed parts (spec 033)', () => {
  it('starts every part light, with the wheel and 8 h of sleep', () => {
    const p = readProfile({ done: true });
    expect(p.detailed).toEqual([]);
    expect(p.todayView).toBe('wheel');
    expect(p.sleepNeed).toBe(480);
  });

  it('switches a part to detailed and back', () => {
    const once = toggleDetailed(DEFAULT_PROFILE, 'food');
    expect(isDetailed(once, 'food')).toBe(true);
    expect(isDetailed(once, 'gym')).toBe(false);
    expect(isDetailed(toggleDetailed(once, 'food'), 'food')).toBe(false);
  });

  it('ignores damaged values', () => {
    const p = readProfile({ detailed: ['food', 'nope', 3], todayView: 'grid', sleepNeed: 20 });
    expect(p.detailed).toEqual(['food']);
    expect(p.todayView).toBe('wheel');
    expect(p.sleepNeed).toBe(480);
  });

  it('keeps the sleep need between 7 and 9 hours', () => {
    expect(stepSleepNeed(480, 1)).toBe(510);
    expect(stepSleepNeed(540, 1)).toBe(540);
    expect(stepSleepNeed(420, -1)).toBe(420);
  });
});
