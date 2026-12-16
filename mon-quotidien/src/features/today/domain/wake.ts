import { isRecord } from '@/lib/guards';
import type { IsoDate } from '@/lib/dates';

import type { ClockMinutes } from './energy';

/** When "I'm up" was tapped. Only counts on the day it was tapped. */
export interface WakeUp {
  date: IsoDate;
  minutes: ClockMinutes;
}

export function isWakeUp(value: unknown): value is WakeUp {
  if (!isRecord(value)) return false;
  const { date, minutes } = value;
  return (
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    typeof minutes === 'number' &&
    Number.isInteger(minutes) &&
    minutes >= 0 &&
    minutes < 24 * 60
  );
}

/** Today's wake time, or null when "I'm up" was not tapped today. */
export function wakeToday(saved: WakeUp | null, today: IsoDate): ClockMinutes | null {
  return saved !== null && saved.date === today ? saved.minutes : null;
}

export type TodayPart = 'overview' | 'hello' | 'mood' | 'food' | 'cycle' | 'gym' | 'money' | 'home';

/** Today's parts, in wheel order (as in the design prototype). */
export const TODAY_PARTS: readonly TodayPart[] = [
  'overview',
  'hello',
  'mood',
  'food',
  'cycle',
  'gym',
  'money',
  'home',
];

/** Where Today opens: Hello until "I'm up" is tapped today, then the overview. */
export function startPart(saved: WakeUp | null, today: IsoDate): TodayPart {
  return wakeToday(saved, today) === null ? 'hello' : 'overview';
}
