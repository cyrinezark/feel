import { isRecord } from '@/lib/guards';
import { DEFAULT_MORNING_REMINDER, isTimeOfDay, type MorningReminder } from '../domain';

/** Every reminder the app can send. Only the morning one for now (spec 002). */
export interface ReminderSettings {
  morning: MorningReminder;
}

export const DEFAULT_REMINDERS: ReminderSettings = { morning: DEFAULT_MORNING_REMINDER };

function readMorning(value: unknown): MorningReminder {
  if (!isRecord(value)) return DEFAULT_MORNING_REMINDER;
  const { enabled, time } = value;
  if (typeof enabled !== 'boolean' || !isTimeOfDay(time)) return DEFAULT_MORNING_REMINDER;
  return { enabled, time: { hour: time.hour, minute: time.minute } };
}

/** Reads saved reminders defensively: anything damaged falls back to the defaults. */
export function parseReminderSettings(json: string | null): ReminderSettings {
  if (json === null) return DEFAULT_REMINDERS;
  try {
    const data: unknown = JSON.parse(json);
    return isRecord(data) ? { morning: readMorning(data.morning) } : DEFAULT_REMINDERS;
  } catch {
    return DEFAULT_REMINDERS;
  }
}
