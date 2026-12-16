import { greetingFor } from '../greeting';
import { isWakeUp, startPart, wakeToday } from '../wake';

describe('greetingFor (spec 031, criterion 4)', () => {
  it.each([
    [5, 'morning'],
    [11, 'morning'],
    [12, 'afternoon'],
    [17, 'afternoon'],
    [18, 'evening'],
    [22, 'evening'],
    [23, 'night'],
    [4, 'night'],
  ])('at %ih says %s', (hour, greeting) => {
    expect(greetingFor(hour)).toBe(greeting);
  });
});

describe('startPart (spec 031, criterion 3)', () => {
  const today = '2026-12-16';

  it('opens on Hello before "I\'m up"', () => {
    expect(startPart(null, today)).toBe('hello');
  });

  it('opens on the overview once up today', () => {
    expect(startPart({ date: today, minutes: 462 }, today)).toBe('overview');
    expect(wakeToday({ date: today, minutes: 462 }, today)).toBe(462);
  });

  it('ignores a wake time from yesterday', () => {
    expect(startPart({ date: '2026-12-15', minutes: 462 }, today)).toBe('hello');
    expect(wakeToday({ date: '2026-12-15', minutes: 462 }, today)).toBeNull();
  });
});

describe('isWakeUp', () => {
  it('accepts a saved wake time and refuses damaged ones', () => {
    expect(isWakeUp({ date: '2026-12-16', minutes: 462 })).toBe(true);
    expect(isWakeUp({ date: '16-12-2026', minutes: 462 })).toBe(false);
    expect(isWakeUp({ date: '2026-12-16', minutes: 1440 })).toBe(false);
    expect(isWakeUp({ date: '2026-12-16', minutes: 7.5 })).toBe(false);
    expect(isWakeUp(null)).toBe(false);
  });
});
