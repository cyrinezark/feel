import { isRecord } from '@/lib/guards';

/** A time on the clock, 24-hour, with no date. */
export interface TimeOfDay {
  hour: number; // 0–23
  minute: number; // 0–59
}

export function isTimeOfDay(value: unknown): value is TimeOfDay {
  if (!isRecord(value)) return false;
  const { hour, minute } = value;
  return isWhole(hour, 0, 23) && isWhole(minute, 0, 59);
}

function isWhole(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

/** Shown as HH:MM, 24-hour: 07:05. */
export function formatTime({ hour, minute }: TimeOfDay): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Reads a typed time. Accepts 7, 7:30, 07:30, 7h30, 7.30, 730 and 0730.
 * Returns null when it is not a real time.
 */
export function parseTime(text: string): TimeOfDay | null {
  const clean = text.trim().toLowerCase();
  const match = /^(\d{1,2})(?:[:h.](\d{2})?)?$/.exec(clean) ?? /^(\d{1,2})(\d{2})$/.exec(clean);
  if (!match) return null;
  const time = { hour: Number(match[1]), minute: Number(match[2] ?? 0) };
  return isTimeOfDay(time) ? time : null;
}
