import { addDays, isIsoDate, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

/**
 * The phone's calendars (spec 034): only what plans the day is kept, never titles: when the
 * first event of each day starts. Every calendar the phone knows counts (iCloud, Google,
 * Outlook…).
 */
export interface CalendarDays {
  /** First timed event of each day, in minutes after midnight; null when the day is free. */
  first: Record<IsoDate, number | null>;
  syncedAt: string | null;
}

export const EMPTY_CALENDAR: CalendarDays = { first: {}, syncedAt: null };

export interface EventTime {
  /** Local "YYYY-MM-DDTHH:MM". */
  start: string;
  allDay: boolean;
}

/** First timed event per day over `days` days from `today` (all-day events don't count). */
export function firstEvents(
  events: readonly EventTime[],
  today: IsoDate,
  days = 8,
): Record<IsoDate, number | null> {
  const out: Record<IsoDate, number | null> = {};
  for (let i = 0; i < days; i++) out[addDays(today, i)] = null;
  for (const e of events) {
    if (e.allDay) continue;
    const d = e.start.slice(0, 10);
    if (!(d in out)) continue;
    const m = Number(e.start.slice(11, 13)) * 60 + Number(e.start.slice(14, 16));
    if (!Number.isFinite(m)) continue;
    const old = out[d];
    out[d] = old === null || old === undefined ? m : Math.min(old, m);
  }
  return out;
}

export function readCalendar(value: unknown): CalendarDays {
  if (!isRecord(value)) return EMPTY_CALENDAR;
  const first: Record<IsoDate, number | null> = {};
  if (isRecord(value.first))
    for (const [d, m] of Object.entries(value.first)) {
      if (!isIsoDate(d)) continue;
      if (m === null) first[d] = null;
      else if (typeof m === 'number' && Number.isInteger(m) && m >= 0 && m < 1440) first[d] = m;
    }
  return { first, syncedAt: typeof value.syncedAt === 'string' ? value.syncedAt : null };
}
