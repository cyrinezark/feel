import type { IsoDate } from '@/lib/dates';

import type { EventTime, SleepSegment, Workout } from '../domain';

/** What one read of the phone's health store brings back, already in Feel's shapes. */
export interface HealthRead {
  sleep: SleepSegment[];
  steps: { date: IsoDate; count: number }[];
  workouts: Workout[];
  /** Days with menstrual flow. */
  flowDays: IsoDate[];
}

/** Apple Health on an iPhone, Health Connect on Android, nothing on the web. */
export interface HealthSource {
  kind: 'appleHealth' | 'healthConnect' | null;
  available(): Promise<boolean>;
  /** Asks the person for read access; true when it can read. */
  connect(): Promise<boolean>;
  read(from: Date, to: Date): Promise<HealthRead>;
}

/** The phone's calendars (read only). */
export interface CalendarSource {
  available: boolean;
  connect(): Promise<boolean>;
  read(from: Date, to: Date): Promise<EventTime[]>;
}

const two = (n: number) => String(n).padStart(2, '0');

/** A date as local wall-clock "YYYY-MM-DDTHH:MM". */
export function localStamp(d: Date): string {
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
}

export const localDay = (d: Date): IsoDate => localStamp(d).slice(0, 10);
