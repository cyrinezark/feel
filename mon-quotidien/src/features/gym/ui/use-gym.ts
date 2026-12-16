import { useStore } from '@/hooks/use-store';
import { todayIso } from '@/lib/dates';

import { gymStore } from '../data/gym-store';
import { monthCount, nextGymDay, weekCount, weekMarks, type GymData } from '../domain';

export function useGym() {
  const { value, loaded } = useStore(gymStore);
  const today = todayIso();
  return {
    gym: value,
    loaded,
    today,
    week: weekMarks(value, today),
    count: weekCount(value, today),
    month: monthCount(value, today),
    next: nextGymDay(value, today),
    planned: value.days.some(Boolean),
  };
}

export function changeGym(change: (gym: GymData) => GymData): Promise<void> {
  return gymStore.update(change);
}

/** A short id that is new on this phone. */
export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
