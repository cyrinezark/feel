import { stringsFor, type Lang } from '@/lib/i18n';
import type { TimeOfDay } from './time-of-day';

/** The daily "good morning" notification, set on the Me tab. */
export interface MorningReminder {
  enabled: boolean;
  time: TimeOfDay;
}

/** Off until the user turns it on; 07:30 is only the starting suggestion. */
export const DEFAULT_MORNING_REMINDER: MorningReminder = {
  enabled: false,
  time: { hour: 7, minute: 30 },
};

/** Gentle text, no guilt: it is a nudge to open the day, not an alarm. */
export function morningReminderText(lang: Lang = 'en'): { title: string; body: string } {
  const t = stringsFor(lang).reminder;
  return { title: t.notificationTitle, body: t.notificationBody };
}

/** One line for the settings screen. */
export function describeMorningReminder(
  reminder: MorningReminder,
  formatted: string,
  lang: Lang = 'en',
): string {
  const t = stringsFor(lang).reminder;
  return reminder.enabled ? t.everyDay(formatted) : t.off;
}
