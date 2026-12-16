import { parseWakeUp } from '../wake-store';

describe('parseWakeUp', () => {
  it('reads a saved wake time', () => {
    expect(parseWakeUp('{"date":"2026-12-16","minutes":462}')).toEqual({
      date: '2026-12-16',
      minutes: 462,
    });
  });

  it('gives null for nothing saved, damaged or wrong data', () => {
    expect(parseWakeUp(null)).toBeNull();
    expect(parseWakeUp('{oops')).toBeNull();
    expect(parseWakeUp('{"date":"2026-12-16"}')).toBeNull();
  });
});
