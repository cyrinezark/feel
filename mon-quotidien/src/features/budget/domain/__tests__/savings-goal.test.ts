import { goalShare, makeGoal, readGoal, savedSoFar } from '../savings-goal';

const trip = { name: 'Trip', target: 100_000, accountUid: 'acc-2', saved: 0 };

describe('savings goal (spec 033)', () => {
  it('fills from the picked bank account', () => {
    expect(savedSoFar(trip, { 'acc-2': 25_000 })).toBe(25_000);
    expect(goalShare(trip, { 'acc-2': 25_000 })).toBe(0.25);
  });

  it('falls back to the amount typed when the account is unknown or by hand', () => {
    expect(savedSoFar({ ...trip, saved: 4_000 }, {})).toBe(4_000);
    expect(savedSoFar({ ...trip, accountUid: null, saved: 4_000 }, { 'acc-2': 9 })).toBe(4_000);
  });

  it('never goes past the target or below zero', () => {
    expect(goalShare(trip, { 'acc-2': 500_000 })).toBe(1);
    expect(savedSoFar(trip, { 'acc-2': -3_000 })).toBe(0);
  });

  it('needs a name and a target', () => {
    expect(makeGoal({ name: '  ', target: 100, accountUid: null, saved: null })).toBeNull();
    expect(makeGoal({ name: 'Car', target: null, accountUid: null, saved: null })).toBeNull();
    expect(makeGoal({ name: ' Car ', target: 500, accountUid: null, saved: null })).toEqual({
      name: 'Car',
      target: 500,
      accountUid: null,
      saved: 0,
    });
  });

  it('reads a saved goal and refuses a damaged one', () => {
    expect(readGoal(trip)).toEqual(trip);
    expect(readGoal({ name: 'x', target: -1 })).toBeNull();
    expect(readGoal('nope')).toBeNull();
    expect(readGoal({ name: 'x', target: 500, accountUid: 3, saved: -2 })).toEqual({
      name: 'x',
      target: 500,
      accountUid: null,
      saved: 0,
    });
    expect(goalShare({ ...trip, target: 0 }, {})).toBe(0);
  });
});
