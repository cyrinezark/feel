import { isMoodToday, moodOfToday, thingsLeftToday } from '../mood';
import { TODAY_PARTS, visibleParts } from '../wake';

const today = '2026-12-16';

describe('mood of the day', () => {
  it('accepts only a date and a level from 0 to 4', () => {
    expect(isMoodToday({ date: today, level: 3 })).toBe(true);
    expect(isMoodToday({ date: today, level: 5 })).toBe(false);
    expect(isMoodToday({ date: today, level: 1.5 })).toBe(false);
    expect(isMoodToday({ date: '16-12-2026', level: 1 })).toBe(false);
    expect(isMoodToday(null)).toBe(false);
  });

  it('only counts on the day it was picked', () => {
    expect(moodOfToday({ date: today, level: 2 }, today)).toBe(2);
    expect(moodOfToday({ date: '2026-12-15', level: 2 }, today)).toBeNull();
    expect(moodOfToday(null, today)).toBeNull();
  });

  it('counts what is left: getting up and the mood', () => {
    expect(thingsLeftToday(null, null)).toBe(2);
    expect(thingsLeftToday(420, null)).toBe(1);
    expect(thingsLeftToday(420, 3)).toBe(0);
  });
});

describe('Today parts', () => {
  it('follow the prototype order, overview first and home last', () => {
    expect(TODAY_PARTS).toEqual([
      'overview',
      'hello',
      'mood',
      'food',
      'cycle',
      'gym',
      'money',
      'home',
    ]);
  });
});

describe('visible parts', () => {
  it('always keeps Overview and Hello, and hides parts whose modules are off', () => {
    expect(visibleParts(() => false)).toEqual(['overview', 'hello']);
    expect(visibleParts((m) => m === 'meds' || m === 'money')).toEqual([
      'overview',
      'hello',
      'mood',
      'money',
    ]);
    expect(visibleParts(() => true)).toEqual(TODAY_PARTS);
  });
});
