import { DEFAULT_MORNING_REMINDER, describeMorningReminder } from '../morning-reminder';

describe('morning reminder', () => {
  it('spec 002 AC1: is off until the user turns it on', () => {
    expect(DEFAULT_MORNING_REMINDER.enabled).toBe(false);
  });

  it('describes itself in one line', () => {
    expect(describeMorningReminder(DEFAULT_MORNING_REMINDER, '07:30')).toBe('Off');
    expect(describeMorningReminder({ ...DEFAULT_MORNING_REMINDER, enabled: true }, '07:30')).toBe(
      'Every day at 07:30',
    );
  });
});
