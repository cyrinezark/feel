import { useStore } from '@/hooks/use-store';
import { todayIso } from '@/lib/dates';

import { homeStore } from '../data/home-store';
import {
  addChore,
  doneThisWeek,
  dueToday,
  markDone,
  nextUp,
  planWeek,
  removeChore,
  snooze,
  streak,
  type HomeData,
} from '../domain';

export function useHome() {
  const { value, loaded } = useStore(homeStore);
  const today = todayIso();
  const daily = value.chores.find((c) => c.everyDays === 1) ?? null;
  return {
    home: value,
    loaded,
    today,
    due: dueToday(value.chores, today),
    plan: planWeek(value.chores, today),
    weekDone: doneThisWeek(value, today),
    next: nextUp(value.chores, today),
    daily,
    dailyStreak: daily ? streak(value, daily.id, today) : 0,
  };
}

function change(update: (home: HomeData) => HomeData) {
  return homeStore.update(update);
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const choreDone = (id: string) => change((h) => markDone(h, id, todayIso()));
export const choreLater = (id: string) => change((h) => snooze(h, id, todayIso()));
export const choreRemove = (id: string) => change((h) => removeChore(h, id));
export const choreAdd = (name: string, everyDays: number) =>
  change((h) => addChore(h, { id: newId(), name, everyDays }, todayIso()));
/** Puts the home back as it was (undo). */
export const homeRestore = (previous: HomeData) => homeStore.update(() => previous);
