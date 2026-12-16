/**
 * Password and sign-in rules (spec 032). Pure: no network, no storage.
 * The same minimums are set on the server (Supabase Auth), so they cannot be bypassed.
 */

export const MIN_PASSWORD_LENGTH = 10;

/** Passwords people pick most often (lower case). Refused even when long enough. */
const COMMON = new Set([
  'password',
  'password1',
  'password12',
  'password123',
  'password1234',
  'passw0rd',
  'motdepasse',
  'motdepasse1',
  'motdepasse123',
  '1234567890',
  '12345678910',
  '0123456789',
  'azertyuiop',
  'azerty1234',
  'azerty123456',
  'qwertyuiop',
  'qwerty1234',
  'qwerty123456',
  '1q2w3e4r5t',
  '1qaz2wsx3edc',
  'iloveyou12',
  'iloveyou123',
  'jetaime123',
  'soleil1234',
  'football12',
  'baseball12',
  'welcome123',
  'bienvenue1',
  'letmein123',
  'admin12345',
  'administrator',
  'abcdefghij',
  'abcd123456',
  'abc1234567',
  'a1b2c3d4e5',
  'princess12',
  'sunshine12',
  'trustno1234',
  'starwars12',
  'dragon1234',
  'monkey1234',
  'master1234',
  'superman12',
  'changeme12',
  'chocolat12',
  'loveyou123',
  'feel123456',
  'feelfeel12',
]);

export interface PasswordChecks {
  /** At least MIN_PASSWORD_LENGTH characters. */
  long: boolean;
  /** At least one letter and one digit. */
  lettersAndDigits: boolean;
  /** Not a password from the common list, and not only one repeated or running pattern. */
  notCommon: boolean;
  /** Does not contain the email's name part. */
  notEmail: boolean;
}

const runs = ['0123456789', 'abcdefghijklmnopqrstuvwxyz', 'azertyuiop', 'qwertyuiop', 'asdfghjkl'];

/** True when the password is a single character repeated, or a straight run like 123456789a. */
function isPattern(lower: string): boolean {
  if (new Set(lower).size <= 2) return true;
  const core = lower.replace(/[^a-z0-9]/g, '');
  return (
    core.length >= 6 &&
    runs.some((run) => run.includes(core) || [...run].reverse().join('').includes(core))
  );
}

export function passwordChecks(password: string, email = ''): PasswordChecks {
  const lower = password.toLowerCase();
  const name = email.trim().toLowerCase().split('@')[0] ?? '';
  return {
    long: [...password].length >= MIN_PASSWORD_LENGTH,
    lettersAndDigits: /\p{L}/u.test(password) && /\d/.test(password),
    notCommon: password.length > 0 && !COMMON.has(lower) && !isPattern(lower),
    notEmail: name.length < 3 || !lower.includes(name),
  };
}

export function passwordOk(password: string, email = ''): boolean {
  return Object.values(passwordChecks(password, email)).every(Boolean);
}

export type Strength = 0 | 1 | 2 | 3 | 4;

/**
 * How hard the password is to guess, 0 (very weak) to 4 (very strong): length counts most,
 * then the kinds of characters. A password that fails a check is never above 1.
 */
export function passwordStrength(password: string, email = ''): Strength {
  const length = [...password].length;
  if (!passwordOk(password, email)) return length >= 6 ? 1 : 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  if (length >= 18 || (length >= 14 && kinds >= 3)) return 4;
  if (length >= 14 || kinds >= 3) return 3;
  return 2;
}

/** Email as the server stores it: no spaces around, lower case. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** A plausible address: something@something.tld, no spaces. The server checks the rest. */
export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email.trim()) && email.trim().length <= 254;
}

/** After this many wrong passwords in a row, this device waits before trying again. */
export const FREE_ATTEMPTS = 5;
const FIRST_WAIT_MS = 30_000;
const LONGEST_WAIT_MS = 15 * 60_000;
/** Wrong attempts older than this are forgotten. */
const FORGET_AFTER_MS = 60 * 60_000;

/** Times (ms) of recent wrong sign-ins, oldest first. */
export type Failures = readonly number[];

export function recordFailure(failures: Failures, now: number): number[] {
  return [...failures.filter((at) => now - at < FORGET_AFTER_MS), now].slice(-20);
}

/**
 * How long (ms) before the next try is allowed: none for the first 5 wrong passwords, then
 * 30 s, doubling with each one after, up to 15 minutes. Counts from the last wrong attempt.
 */
export function waitBeforeNextTry(failures: Failures, now: number): number {
  const recent = failures.filter((at) => now - at < FORGET_AFTER_MS);
  const over = recent.length - FREE_ATTEMPTS;
  if (over < 0) return 0;
  const wait = Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** over);
  const last = recent.at(-1) ?? now;
  return Math.max(0, last + wait - now);
}

export function readFailures(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((v): v is number => typeof v === 'number' && Number.isFinite(v)).slice(-20)
    : [];
}
