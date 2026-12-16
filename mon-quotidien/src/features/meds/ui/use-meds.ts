import { useStore } from '@/hooks/use-store';
import { todayIso } from '@/lib/dates';

import { medsStore, takenStore } from '../data/meds-store';
import { sortMeds, takenIds, toggleTaken, type Med } from '../domain';

export function useMeds() {
  const meds = useStore(medsStore);
  const taken = useStore(takenStore);
  return { meds: meds.value, taken: takenIds(taken.value, todayIso()), loaded: meds.loaded };
}

/** A short id that is new on this phone. */
export function newMedId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function addMed(name: string, time: number): Promise<void> {
  const med: Med = { id: newMedId(), name: name.trim(), time };
  return medsStore.update((list) => sortMeds([...list, med]));
}

export function removeMed(id: string): Promise<void> {
  return medsStore.update((list) => list.filter((m) => m.id !== id));
}

export function setMeds(meds: Med[]): Promise<void> {
  return medsStore.update(() => sortMeds(meds));
}

export function tickMed(id: string): Promise<void> {
  return takenStore.update((saved) => toggleTaken(saved, todayIso(), id));
}
