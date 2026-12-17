import { canInvite, isSharedKey, normalizeCode, NO_SHARE, others, showCode } from '../share';

describe('sharing the home (spec 030)', () => {
  it('shares only the grocery list, pantry and chores', () => {
    expect(isSharedKey('food.pantry.v1')).toBe(true);
    expect(isSharedKey('home.v1')).toBe(true);
    for (const key of ['food.log.v1', 'mind.v1', 'budget.settings.v1', 'profile.v1'])
      expect(isSharedKey(key)).toBe(false);
  });

  it('reads a code however it is typed, and refuses look-alikes', () => {
    expect(normalizeCode(' abcd-efgh ')).toBe('ABCDEFGH');
    expect(normalizeCode('ABCD EFG2')).toBe('ABCDEFG2');
    expect(normalizeCode('ABCDEFG0')).toBeNull();
    expect(normalizeCode('ABCDEFGI')).toBeNull();
    expect(normalizeCode('ABC')).toBeNull();
    expect(showCode('ABCDEFGH')).toBe('ABCD EFGH');
  });

  it('allows up to 2 other people', () => {
    const me = { name: 'Cyrine', me: true };
    const sam = { name: 'Sam', me: false };
    expect(canInvite(NO_SHARE)).toBe(true);
    expect(canInvite({ shareId: 's', members: [me, sam] })).toBe(true);
    expect(canInvite({ shareId: 's', members: [me, sam, { name: 'Alex', me: false }] })).toBe(
      false,
    );
    expect(others({ shareId: 's', members: [me, sam] })).toEqual(['Sam']);
  });
});
