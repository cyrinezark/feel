import { useEffect, useState, useSyncExternalStore } from 'react';

import { todayIso } from '@/lib/dates';

import { moodStore } from '../data/mood-store';
import { wakeStore } from '../data/wake-store';
import {
  moodOfToday,
  shiftWake,
  startPart,
  wakeToday,
  type ClockMinutes,
  type MoodLevel,
  type TodayPart,
} from '../domain';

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

/** Moves today's wake time a few minutes earlier or later. */
export function nudgeUp(by: number): Promise<void> {
  return wakeStore.update((saved) =>
    saved === null ? saved : { ...saved, minutes: shiftWake(saved.minutes, by) },
  );
}

export function clearUp(): Promise<void> {
  return wakeStore.update(() => null);
}

/** Today's mood (kept on the phone only), or null when none was picked today. */
export function useMood(): MoodLevel | null {
  useEffect(() => {
    moodStore.load().catch(() => console.warn('Mood could not be loaded.'));
  }, []);
  const { value } = useSyncExternalStore(
    moodStore.subscribe,
    moodStore.getSnapshot,
    moodStore.getSnapshot,
  );
  return moodOfToday(value, todayIso());
}

export function pickMood(level: MoodLevel): Promise<void> {
  const saved = { date: todayIso(), level };
  return moodStore.update(() => saved);
}

export { minutesNow };
