import { DEFAULT_REMINDERS, parseReminderSettings } from '../reminder-settings';

describe('parseReminderSettings', () => {
  it('starts with the reminder off', () => {
    expect(parseReminderSettings(null)).toEqual(DEFAULT_REMINDERS);
  });

  it('reads saved settings back', () => {
    const saved = { morning: { enabled: true, time: { hour: 6, minute: 45 } } };
    expect(parseReminderSettings(JSON.stringify(saved))).toEqual(saved);
  });

  it.each([
    'not json',
    '[]',
    '42',
    JSON.stringify({ morning: 'yes' }),
    JSON.stringify({ morning: { enabled: 'yes', time: { hour: 7, minute: 0 } } }),
    JSON.stringify({ morning: { enabled: true, time: { hour: 25, minute: 0 } } }),
  ])('falls back to the defaults for damaged data: %s', (json) => {
    expect(parseReminderSettings(json)).toEqual(DEFAULT_REMINDERS);
  });
});
