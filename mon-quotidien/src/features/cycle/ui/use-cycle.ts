import { useStore } from '@/hooks/use-store';
import { hasCycle, type CycleAnswer } from '@/features/profile/domain';
import { updateHealth, useProfile } from '@/features/profile/ui/use-profile';
import { todayIso, type IsoDate } from '@/lib/dates';

import { startsStore, symptomStore } from '../data/cycle-store';
import {
  addStart,
  cycleToday,
  learnedLength,
  pastCycles,
  toggleSymptom,
  type Symptom,
} from '../domain';

/** Everything the cycle screens need, from the answers and what was logged. */
export function useCycle() {
  const { health, loaded } = useProfile();
  const starts = useStore(startsStore);
  const symptoms = useStore(symptomStore);
  const today = todayIso();

  const all = health.lastPeriod ? addStart(starts.value, health.lastPeriod) : starts.value;
  const learned = learnedLength(all);
  const length = learned ?? health.cycleLength;
  const last = all.at(-1) ?? null;
  const now = last === null ? null : cycleToday(last, length, today);

  return {
    loaded: loaded && starts.loaded,
    has: hasCycle(health),
    answer: health.cycle,
    usual: health.cycleLength,
    learned,
    length,
    last,
    starts: all,
    now,
    past: pastCycles(all),
    startedToday: last === today,
    symptomsToday: symptoms.value[today] ?? [],
  };
}

/** Logs today as a period start, keeping the previous start (from first launch) in the history. */
export async function periodStartedToday(previous: IsoDate | null): Promise<void> {
  const today = todayIso();
  await startsStore.update((list) => addStart(previous ? addStart(list, previous) : list, today));
  await updateHealth({ lastPeriod: today });
}

/** Takes back "started today": the last period goes back to the one before. */
export async function undoPeriodStart(all: readonly IsoDate[]): Promise<void> {
  const today = todayIso();
  await startsStore.update((list) => list.filter((d) => d !== today));
  await updateHealth({ lastPeriod: all.filter((d) => d !== today).at(-1) ?? null });
}

export function toggleSymptomToday(symptom: Symptom): Promise<void> {
  return symptomStore.update((log) => toggleSymptom(log, todayIso(), symptom));
}

export function saveCycleSetUp(
  answer: CycleAnswer | null,
  cycleLength: number,
  lastPeriod: IsoDate | null,
): Promise<void> {
  return updateHealth({ cycle: answer, cycleLength, lastPeriod });
}
