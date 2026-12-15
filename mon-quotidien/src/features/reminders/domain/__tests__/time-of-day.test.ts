import { formatTime, isTimeOfDay, parseTime } from '../time-of-day';

describe('parseTime', () => {
  it.each([
    ['7', { hour: 7, minute: 0 }],
    ['7:30', { hour: 7, minute: 30 }],
    ['07:30', { hour: 7, minute: 30 }],
    ['7h30', { hour: 7, minute: 30 }],
    ['7h', { hour: 7, minute: 0 }],
    ['7.05', { hour: 7, minute: 5 }],
    ['730', { hour: 7, minute: 30 }],
    ['0730', { hour: 7, minute: 30 }],
    [' 23:59 ', { hour: 23, minute: 59 }],
    ['0:00', { hour: 0, minute: 0 }],
  ])('reads "%s"', (text, expected) => {
    expect(parseTime(text)).toEqual(expected);
  });

  it.each(['', '24:00', '7:60', '7:5', 'seven', '12345', '-1:00'])('rejects "%s"', (text) => {
    expect(parseTime(text)).toBeNull();
  });
});

describe('formatTime', () => {
  it('pads to HH:MM, 24-hour', () => {
    expect(formatTime({ hour: 7, minute: 5 })).toBe('07:05');
    expect(formatTime({ hour: 22, minute: 45 })).toBe('22:45');
  });
});

describe('isTimeOfDay', () => {
  it('accepts real times only', () => {
    expect(isTimeOfDay({ hour: 7, minute: 30 })).toBe(true);
    expect(isTimeOfDay({ hour: 7.5, minute: 0 })).toBe(false);
    expect(isTimeOfDay({ hour: 7 })).toBe(false);
    expect(isTimeOfDay(null)).toBe(false);
    expect(isTimeOfDay('07:30')).toBe(false);
  });
});
