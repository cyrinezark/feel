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
export const MORNING_REMINDER_TEXT = {
  title: 'Good morning',
  body: 'Tap when you are up and your day plan will be ready.',
} as const;

/** One line for the settings screen. */
export function describeMorningReminder(reminder: MorningReminder, formatted: string): string {
  return reminder.enabled ? `Every day at ${formatted}` : 'Off';
}
