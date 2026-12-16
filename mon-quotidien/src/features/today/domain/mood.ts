import type { IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

/** How the day feels, from 0 (low) to 4 (great). */
export type MoodLevel = 0 | 1 | 2 | 3 | 4;

export const MOOD_LEVELS: readonly MoodLevel[] = [0, 1, 2, 3, 4];

/** The mood picked on Today, with the day it was picked. */
export interface MoodToday {
  date: IsoDate;
  level: MoodLevel;
}

export function isMoodLevel(value: unknown): value is MoodLevel {
  return typeof value === 'number' && MOOD_LEVELS.some((level) => level === value);
}

export function isMoodToday(value: unknown): value is MoodToday {
  if (!isRecord(value)) return false;
  const { date, level } = value;
  return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && isMoodLevel(level);
}

/** Today's mood, or null when none was picked today. */
export function moodOfToday(saved: MoodToday | null, today: IsoDate): MoodLevel | null {
  return saved !== null && saved.date === today ? saved.level : null;
}

/** What is still to do on Today: getting up and saying how you feel. */
export function thingsLeftToday(wake: number | null, mood: MoodLevel | null): number {
  return (wake === null ? 1 : 0) + (mood === null ? 1 : 0);
}
