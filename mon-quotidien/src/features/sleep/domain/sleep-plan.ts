import { addDays, weekdayOf, type IsoDate } from '@/lib/dates';

/** Minutes after midnight (07:30 = 450). */
type ClockMinutes = number;

const DAY = 24 * 60;

/** Time to get ready before work starts (spec 033). */
export const READY_BEFORE_WORK = 90;
/** Wind-down starts this long before bed. */
export const WIND_DOWN = 45;

export interface WakeSettings {
  /** Usual wake-up. */
  wake: ClockMinutes;
  /** Work days, Monday first. */
  workDays: readonly boolean[];
  workFrom: ClockMinutes;
}

export interface SleepPlan {
  /** The day the plan wakes up on. */
  wakeDate: IsoDate;
  wake: ClockMinutes;
  bed: ClockMinutes;
  windDown: ClockMinutes;
  /** True when work moved the wake-up earlier than usual. */
  forWork: boolean;
  /** The calendar's first event that moved the wake-up earlier (spec 034), or null. */
  forEvent: ClockMinutes | null;
}

const clock = (m: number): ClockMinutes => ((m % DAY) + DAY) % DAY;

/** Wake-up on a day: the usual time, or earlier so there is time to get ready for work. */
export function wakeOn(
  settings: WakeSettings,
  date: IsoDate,
): { wake: ClockMinutes; forWork: boolean } {
  const works = settings.workDays[weekdayOf(date)] === true;
  const ready = settings.workFrom - READY_BEFORE_WORK;
  if (works && ready >= 0 && ready < settings.wake) return { wake: ready, forWork: true };
  return { wake: settings.wake, forWork: false };
}

/**
 * Tonight's plan: bed so that `need` minutes of sleep end at tomorrow's wake-up. With the
 * phone's calendar (spec 034), an early first event tomorrow moves the wake-up earlier too.
 */
export function sleepPlan(
  settings: WakeSettings,
  need: number,
  today: IsoDate,
  firstEventTomorrow: ClockMinutes | null = null,
): SleepPlan {
  const wakeDate = addDays(today, 1);
  const usual = wakeOn(settings, wakeDate);
  const ready = firstEventTomorrow === null ? null : firstEventTomorrow - READY_BEFORE_WORK;
  const byEvent = ready !== null && ready >= 0 && ready < usual.wake;
  const wake = byEvent ? ready : usual.wake;
  const bed = clock(wake - need);
  return {
    wakeDate,
    wake,
    bed,
    windDown: clock(bed - WIND_DOWN),
    forWork: usual.forWork && !byEvent,
    forEvent: byEvent ? firstEventTomorrow : null,
  };
}
