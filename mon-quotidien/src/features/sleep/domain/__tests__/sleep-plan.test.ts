import { sleepPlan, wakeOn } from '../sleep-plan';

// Monday to Friday, work at 08:00, usual wake 07:30.
const settings = {
  wake: 7 * 60 + 30,
  workDays: [true, true, true, true, true, false, false],
  workFrom: 8 * 60,
};

describe('sleep plan (spec 033)', () => {
  it('wakes 90 minutes before work on a work day', () => {
    expect(wakeOn(settings, '2026-12-17')).toEqual({ wake: 390, forWork: true });
  });

  it('keeps the usual wake-up on a day off', () => {
    expect(wakeOn(settings, '2026-12-19')).toEqual({ wake: 450, forWork: false });
  });

  it('keeps the usual wake-up when it is already early enough', () => {
    expect(wakeOn({ ...settings, workFrom: 10 * 60 }, '2026-12-17')).toEqual({
      wake: 450,
      forWork: false,
    });
  });

  it('plans bed and wind-down from tomorrow, across midnight', () => {
    // Wednesday 16-12 → Thursday is a work day: wake 06:30, bed 22:30, wind-down 21:45.
    expect(sleepPlan(settings, 8 * 60, '2026-12-16')).toEqual({
      wakeDate: '2026-12-17',
      wake: 390,
      bed: 1350,
      windDown: 1305,
      forWork: true,
      forEvent: null,
    });
    // Friday night → Saturday: usual 07:30, 9 h → bed 22:30.
    expect(sleepPlan(settings, 9 * 60, '2026-12-18').bed).toBe(1350);
    // A late riser: wake 09:00 with 7 h → bed 02:00.
    expect(sleepPlan({ ...settings, wake: 540, workDays: [] }, 420, '2026-12-18').bed).toBe(120);
  });

  it('wakes earlier for an early first event in the calendar (spec 034)', () => {
    // Saturday: usual 07:30, but a 07:00 train → up 05:30, bed 21:30.
    const plan = sleepPlan(settings, 8 * 60, '2026-12-18', 7 * 60);
    expect(plan).toMatchObject({ wake: 330, bed: 1290, forWork: false, forEvent: 420 });
    // A late event changes nothing.
    expect(sleepPlan(settings, 8 * 60, '2026-12-18', 15 * 60)).toMatchObject({
      wake: 450,
      forEvent: null,
    });
  });
});
