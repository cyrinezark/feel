import {
  FREE_ATTEMPTS,
  isEmail,
  normalizeEmail,
  passwordChecks,
  passwordOk,
  passwordStrength,
  readFailures,
  recordFailure,
  waitBeforeNextTry,
} from '../password';

describe('password checks (spec 032)', () => {
  it('needs 10 characters with letters and digits', () => {
    expect(passwordChecks('short1').long).toBe(false);
    expect(passwordChecks('longenoughpw').lettersAndDigits).toBe(false);
    expect(passwordChecks('1234567890123').lettersAndDigits).toBe(false);
    expect(passwordOk('lune-verte-42')).toBe(true);
  });

  it('counts characters, not bytes, so accents and emoji are fine', () => {
    expect(passwordChecks('été-été-2é').long).toBe(true);
    expect(passwordOk('ma vie à moi 7')).toBe(true);
  });

  it('refuses common passwords, whatever the case', () => {
    expect(passwordChecks('Password123').notCommon).toBe(false);
    expect(passwordChecks('AZERTYUIOP').notCommon).toBe(false);
    expect(passwordChecks('motdepasse123').notCommon).toBe(false);
  });

  it('refuses repeated characters and straight runs', () => {
    expect(passwordChecks('aaaaaaaaaa1').notCommon).toBe(false);
    expect(passwordChecks('a1a1a1a1a1a1').notCommon).toBe(false);
    expect(passwordChecks('abcdefgh12').notCommon).toBe(true);
    expect(passwordChecks('123456789a').notCommon).toBe(true);
    expect(passwordChecks('0123456789').notCommon).toBe(false);
  });

  it("refuses a password that contains the email's name", () => {
    expect(passwordChecks('cyrine2026!', 'Cyrine@example.com').notEmail).toBe(false);
    expect(passwordChecks('lune-verte-42', 'cyrine@example.com').notEmail).toBe(true);
    // Very short names are not checked (too many false alarms).
    expect(passwordChecks('jo-lune-verte-42', 'jo@example.com').notEmail).toBe(true);
  });

  it('is empty-safe', () => {
    expect(passwordChecks('')).toEqual({
      long: false,
      lettersAndDigits: false,
      notCommon: false,
      notEmail: true,
    });
  });
});

describe('password strength', () => {
  it('stays weak until every check passes', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('abc')).toBe(0);
    expect(passwordStrength('password123')).toBe(1);
  });

  it('grows with length and kinds of characters', () => {
    expect(passwordStrength('lunevertes4')).toBe(2);
    expect(passwordStrength('Lune-verte-42')).toBe(3);
    expect(passwordStrength('lune verte sous 42 nuages')).toBe(4);
    expect(passwordStrength('Lune-verte-sous-42')).toBe(4);
  });
});

describe('email', () => {
  it('is trimmed and lower-cased like the server does', () => {
    expect(normalizeEmail('  Cyrine@Example.COM ')).toBe('cyrine@example.com');
  });

  it('accepts plausible addresses only', () => {
    expect(isEmail('name@example.com')).toBe(true);
    expect(isEmail('name.surname+feel@mail.example.fr')).toBe(true);
    expect(isEmail('name@example')).toBe(false);
    expect(isEmail('name example@x.com')).toBe(false);
    expect(isEmail('@example.com')).toBe(false);
    expect(isEmail(`${'a'.repeat(250)}@x.com`)).toBe(false);
  });
});

describe('waiting after wrong passwords', () => {
  const now = 1_000_000_000;

  it(`lets the first ${FREE_ATTEMPTS} wrong passwords through without waiting`, () => {
    let failures: number[] = [];
    for (let i = 0; i < FREE_ATTEMPTS - 1; i++) failures = recordFailure(failures, now + i);
    expect(waitBeforeNextTry(failures, now + 10)).toBe(0);
  });

  it('then waits 30 s, doubling each time, up to 15 minutes', () => {
    const five = Array.from({ length: 5 }, (_, i) => now + i);
    expect(waitBeforeNextTry(five, now + 4)).toBe(30_000);
    expect(waitBeforeNextTry([...five, now + 5], now + 5)).toBe(60_000);
    const many = Array.from({ length: 15 }, (_, i) => now + i);
    expect(waitBeforeNextTry(many, now + 14)).toBe(15 * 60_000);
  });

  it('counts down from the last wrong attempt', () => {
    const five = Array.from({ length: 5 }, (_, i) => now + i);
    expect(waitBeforeNextTry(five, now + 4 + 20_000)).toBe(10_000);
    expect(waitBeforeNextTry(five, now + 4 + 31_000)).toBe(0);
  });

  it('forgets wrong attempts after an hour', () => {
    const old = Array.from({ length: 8 }, (_, i) => now + i);
    expect(waitBeforeNextTry(old, now + 61 * 60_000)).toBe(0);
    expect(recordFailure(old, now + 61 * 60_000)).toEqual([now + 61 * 60_000]);
  });

  it('reads saved attempts safely', () => {
    expect(readFailures(null)).toEqual([]);
    expect(readFailures([1, 'x', Number.NaN, 2])).toEqual([1, 2]);
  });
});
