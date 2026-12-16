import { useEffect, useState, useSyncExternalStore } from 'react';

import { todayIso } from '@/lib/dates';

import { wakeStore } from '../data/wake-store';
import { startPart, wakeToday, type ClockMinutes, type TodayPart } from '../domain';

const minutesNow = (date: Date): ClockMinutes => date.getHours() * 60 + date.getMinutes();

/** The time on the clock, updated every 20 seconds. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** Today's wake time and where Today should open. */
export function useWake() {
  useEffect(() => {
    wakeStore.load().catch(() => console.warn('Wake time could not be loaded.'));
  }, []);
  const { value, loaded } = useSyncExternalStore(
    wakeStore.subscribe,
    wakeStore.getSnapshot,
    wakeStore.getSnapshot,
  );
  const today = todayIso();
  const wake = wakeToday(value, today);
  const start: TodayPart = startPart(value, today);
  return { wake, start, loaded };
}

export function markUp(now: Date = new Date()): Promise<void> {
  const saved = { date: todayIso(), minutes: minutesNow(now) };
  return wakeStore.update(() => saved);
}

export function clearUp(): Promise<void> {
  return wakeStore.update(() => null);
}

export { minutesNow };
