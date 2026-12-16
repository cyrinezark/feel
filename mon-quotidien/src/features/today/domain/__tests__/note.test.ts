import { dayNote, shiftWake } from '../note';

describe("the computer's gentle note", () => {
  it('puts a low mood first', () => {
    expect(dayNote(7 * 60, 0, 10 * 60)).toEqual({ kind: 'low' });
    expect(dayNote(null, 1, 10 * 60)).toEqual({ kind: 'low' });
  });

  it('explains how to start before getting up', () => {
    expect(dayNote(null, 3, 9 * 60)).toEqual({ kind: 'morning' });
  });

  it('talks about the dip until an hour after it, then about bed', () => {
    // Up at 07:00: dip at 14:00, bed at 23:00.
    expect(dayNote(7 * 60, 2, 9 * 60)).toEqual({ kind: 'dip', at: 14 * 60 });
    expect(dayNote(7 * 60, null, 15 * 60)).toEqual({ kind: 'dip', at: 14 * 60 });
    expect(dayNote(7 * 60, null, 15 * 60 + 1)).toEqual({ kind: 'bed', at: 23 * 60 });
  });

  it('works when the day goes past midnight', () => {
    // Up at 13:00: dip at 20:00, bed at 05:00.
    expect(dayNote(13 * 60, null, 1 * 60)).toEqual({ kind: 'bed', at: 5 * 60 });
  });
});

describe('shiftWake', () => {
  it('moves by minutes and stays within the day', () => {
    expect(shiftWake(7 * 60, 5)).toBe(7 * 60 + 5);
    expect(shiftWake(2, -5)).toBe(0);
    expect(shiftWake(24 * 60 - 2, 5)).toBe(24 * 60 - 1);
  });
});
