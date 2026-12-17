import { addStart } from '@/features/cycle/domain';
import { startsStore } from '@/features/cycle/data/cycle-store';
import { gymStore } from '@/features/gym/data/gym-store';
import { healthStore } from '@/features/profile/data/profile-store';
import { addDays, type IsoDate } from '@/lib/dates';

import {
  firstEvents,
  nightsFrom,
  periodStarts,
  stepsByDay,
  trainedDays,
  trim,
  type HealthData,
} from '../domain';
import { calendarStore, connectionsStore, healthDataStore } from './health-stores';
import { localDay, type CalendarSource, type HealthSource } from './source-types';

/** A store's saved value, read from the device first if needed. */
async function current<T>(store: {
  load: () => Promise<void>;
  getSnapshot: () => { value: T };
}): Promise<T> {
  await store.load();
  return store.getSnapshot().value;
}

/** Health is read again after 2 hours, the calendar after 1. */
const HEALTH_EVERY = 2 * 3600_000;
const CALENDAR_EVERY = 3600_000;

export function due(syncedAt: string | null, now: Date, every: number): boolean {
  return (
    syncedAt === null ||
    now.getTime() - Date.parse(syncedAt) >= every ||
    Number.isNaN(Date.parse(syncedAt))
  );
}

/** Asks for access; on yes, reads at once. */
export async function connectHealth(source: HealthSource, now = new Date()): Promise<boolean> {
  if (!(await source.available())) return false;
  const ok = await source.connect();
  await connectionsStore.update((c) => ({ ...c, health: ok }));
  if (ok) await syncHealth(source, now, true);
  return ok;
}

export async function disconnectHealth(): Promise<void> {
  await connectionsStore.update((c) => ({ ...c, health: false }));
  await healthDataStore.update(() => readEmpty());
}

const readEmpty = (): HealthData => ({
  nights: [],
  steps: {},
  workouts: [],
  periodStarts: [],
  syncedAt: null,
});

/**
 * Reads the last days from the phone (45 the first time, then 7) and fills Feel in:
 * nights for Sleep, workouts as trained days in Gym, period starts for the cycle.
 */
export async function syncHealth(
  source: HealthSource,
  now = new Date(),
  force = false,
): Promise<void> {
  const connections = await current(connectionsStore);
  if (!connections.health) return;
  const saved = await current(healthDataStore);
  if (!force && !due(saved.syncedAt, now, HEALTH_EVERY)) return;
  const today = localDay(now);
  const fromDay = addDays(today, saved.syncedAt === null ? -45 : -7);
  const read = await source.read(new Date(`${fromDay}T00:00:00`), now);

  const nights = nightsFrom(read.sleep);
  const steps = stepsByDay(read.steps);
  const starts = periodStarts(read.flowDays);
  const next: HealthData = trim(
    {
      nights: [
        ...saved.nights.filter((n) => !nights.some((m) => m.date === n.date)),
        ...nights,
      ].sort((a, b) => (a.date < b.date ? -1 : 1)),
      steps: {
        ...Object.fromEntries(Object.entries(saved.steps).filter(([d]) => d < fromDay)),
        ...steps,
      },
      workouts: [...saved.workouts.filter((w) => w.date < fromDay), ...read.workouts],
      periodStarts: [...new Set([...saved.periodStarts, ...starts])].sort(),
      syncedAt: now.toISOString(),
    },
    today,
  );
  await healthDataStore.update(() => next);

  // Workouts from the watch count as trained days.
  const trained = trainedDays(read.workouts);
  if (trained.length > 0)
    await gymStore.update((g) => ({
      ...g,
      done: [...new Set([...g.done, ...trained])].sort().slice(-500),
    }));

  // Periods logged on the watch or in another app start a cycle in Feel too.
  if (starts.length > 0) {
    await startsStore.update((list) =>
      starts.reduce((all: IsoDate[], d) => addStart(all, d), list),
    );
    const latest = starts.at(-1) ?? null;
    await healthStore.update((h) =>
      latest && (!h.lastPeriod || latest > h.lastPeriod) ? { ...h, lastPeriod: latest } : h,
    );
  }
}

export async function connectCalendar(source: CalendarSource, now = new Date()): Promise<boolean> {
  if (!source.available) return false;
  const ok = await source.connect();
  await connectionsStore.update((c) => ({ ...c, calendar: ok }));
  if (ok) await syncCalendar(source, now, true);
  return ok;
}

export async function disconnectCalendar(): Promise<void> {
  await connectionsStore.update((c) => ({ ...c, calendar: false }));
  await calendarStore.update(() => ({ first: {}, syncedAt: null }));
}

/** Reads the next 8 days of every calendar on the phone: only when each day starts. */
export async function syncCalendar(
  source: CalendarSource,
  now = new Date(),
  force = false,
): Promise<void> {
  const connections = await current(connectionsStore);
  if (!connections.calendar) return;
  const saved = await current(calendarStore);
  if (!force && !due(saved.syncedAt, now, CALENDAR_EVERY)) return;
  const today = localDay(now);
  const events = await source.read(
    new Date(`${today}T00:00:00`),
    new Date(`${addDays(today, 8)}T00:00:00`),
  );
  await calendarStore.update(() => ({
    first: firstEvents(events, today),
    syncedAt: now.toISOString(),
  }));
}
