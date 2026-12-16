import type { IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

/** A medication or supplement to take every day, at one time. */
export interface Med {
  id: string;
  name: string;
  /** Minutes after midnight. */
  time: number;
}

/** Which meds were ticked as taken, and on which day. */
export interface TakenToday {
  date: IsoDate;
  ids: string[];
}

export const MAX_MEDS = 20;

function readMed(value: unknown): Med | null {
  if (!isRecord(value)) return null;
  const { id, name, time } = value;
  if (typeof id !== 'string' || id.length === 0) return null;
  if (typeof name !== 'string' || name.trim().length === 0) return null;
  if (typeof time !== 'number' || !Number.isInteger(time) || time < 0 || time >= 24 * 60) {
    return null;
  }
  return { id, name: name.trim().slice(0, 60), time };
}

/** The saved list, skipping damaged entries, in time order. */
export function readMeds(value: unknown): Med[] {
  if (!Array.isArray(value)) return [];
  return sortMeds(
    value
      .map(readMed)
      .filter((m): m is Med => m !== null)
      .slice(0, MAX_MEDS),
  );
}

export function sortMeds(meds: readonly Med[]): Med[] {
  return [...meds].sort((a, b) => a.time - b.time || a.name.localeCompare(b.name));
}

export function readTaken(value: unknown): TakenToday | null {
  if (!isRecord(value)) return null;
  const { date, ids } = value;
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) return null;
  return { date, ids: ids.map(String) };
}

/** Ids ticked today (an old day counts as nothing ticked). */
export function takenIds(saved: TakenToday | null, today: IsoDate): string[] {
  return saved !== null && saved.date === today ? saved.ids : [];
}

/** Ticks or unticks one med for today. */
export function toggleTaken(saved: TakenToday | null, today: IsoDate, id: string): TakenToday {
  const ids = takenIds(saved, today);
  return { date: today, ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] };
}

/** How many of today's meds are ticked (ids of removed meds do not count). */
export function countTaken(meds: readonly Med[], ids: readonly string[]): number {
  return meds.filter((m) => ids.includes(m.id)).length;
}
