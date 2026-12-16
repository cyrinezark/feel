/**
 * Calendar dates (a day, with no time and no time zone).
 *
 * Two formats, each with one job:
 * - `DisplayDate` (DD-MM-YYYY) is what the user sees and types: everything on screen
 *   goes through `formatDate` / `parseDate`.
 * - `IsoDate` (YYYY-MM-DD) is how dates are stored and compared internally. Strings in
 *   this order sort chronologically ("2026-12-15" < "2027-01-02"), which the budget
 *   rules rely on; DD-MM-YYYY strings do not ("15-12-2026" > "02-01-2027").
 *
 * We never store a JavaScript Date: a bank transaction happens on a given day, and a
 * Date (a UTC instant) can slip to the previous day depending on the time zone.
 */

/** Internal format, YYYY-MM-DD. Never shown to the user. */
export type IsoDate = string;
/** Internal month format, YYYY-MM. */
export type YearMonth = string;
/** User-facing format, DD-MM-YYYY. */
export type DisplayDate = string;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DISPLAY_DATE = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/;

const pad = (n: number) => String(n).padStart(2, '0');

function isRealDay(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= daysInMonth;
}

/** True if `value` is a real day written YYYY-MM-DD. */
export function isIsoDate(value: string): value is IsoDate {
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  return isRealDay(Number(match[1]), Number(match[2]), Number(match[3]));
}

/** Today's date in the phone's time zone (not UTC). */
export function todayIso(now: Date = new Date()): IsoDate {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Internal YYYY-MM-DD → on-screen DD-MM-YYYY. */
export function formatDate(date: IsoDate): DisplayDate {
  return `${date.slice(8, 10)}-${date.slice(5, 7)}-${date.slice(0, 4)}`;
}

/** Internal YYYY-MM → on-screen MM-YYYY. */
export function formatMonth(month: YearMonth): string {
  return `${month.slice(5, 7)}-${month.slice(0, 4)}`;
}

/**
 * Reads a date typed by the user as DD-MM-YYYY (also accepts / or . as separators,
 * and single-digit day or month: "5/1/2027"). Returns the internal YYYY-MM-DD form,
 * or null if it is not a real day.
 */
export function parseDate(input: string): IsoDate | null {
  const match = DISPLAY_DATE.exec(input.trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (!isRealDay(year, month, day)) return null;
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function monthOf(date: IsoDate): YearMonth {
  return date.slice(0, 7);
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The month after `month`: "2026-12" → "2027-01". */
export function nextMonth(month: YearMonth): YearMonth {
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  return m === 12 ? `${year + 1}-01` : `${year}-${pad(m + 1)}`;
}

/**
 * Day `day` of `month`, moved back to the month's last day if the month is shorter:
 * day 31 of "2026-04" → "2026-04-30".
 */
export function dayOfMonthIn(month: YearMonth, day: number): IsoDate {
  const year = Number(month.slice(0, 4));
  const m = Number(month.slice(5, 7));
  return `${month}-${pad(Math.min(day, daysInMonth(year, m)))}`;
}

/** Same day one month later, clamped to the end of the month: 31-01-2027 → 28-02-2027. */
export function addOneMonth(date: IsoDate): IsoDate {
  return dayOfMonthIn(nextMonth(monthOf(date)), Number(date.slice(8, 10)));
}

/** First day of the month after `date`: 15-12-2026 → 01-01-2027. */
export function startOfNextMonth(date: IsoDate): IsoDate {
  return `${nextMonth(monthOf(date))}-01`;
}

/** Number of days from a to b (b − a), unaffected by daylight saving time. */
export function daysBetween(a: IsoDate, b: IsoDate): number {
  const toUtc = (d: IsoDate) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

/** The date a number of days later (or earlier, when negative). */
export function addDays(date: IsoDate, days: number): IsoDate {
  const d = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10) + days));
  return d.toISOString().slice(0, 10);
}

/** Day of the week, Monday = 0 … Sunday = 6. */
export function weekdayOf(date: IsoDate): number {
  const d = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)));
  return (d.getUTCDay() + 6) % 7;
}

/**
 * The days shown for a month in a calendar, Monday first: always 6 weeks of 7 days, with the
 * end of the month before and the start of the month after filling the gaps.
 */
export function monthGrid(month: YearMonth): { date: IsoDate; inMonth: boolean }[] {
  const first = `${month}-01`;
  const start = addDays(first, -weekdayOf(first));
  return Array.from({ length: 42 }, (_, i) => {
    const date = addDays(start, i);
    return { date, inMonth: monthOf(date) === month };
  });
}

/** The month before. */
export function previousMonth(month: YearMonth): YearMonth {
  return monthOf(addDays(`${month}-01`, -1));
}
