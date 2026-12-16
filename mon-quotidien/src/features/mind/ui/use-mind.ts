import { Linking } from 'react-native';

import { useStore } from '@/hooks/use-store';
import { addDays, todayIso } from '@/lib/dates';

import { mindStore } from '../data/mind-store';
import {
  addMoment,
  crisisDaysInARow,
  helpedMost,
  momentsOn,
  removeMoment,
  setHelped,
  summarize,
  weekLevels,
  type MomentKind,
  type Skill,
} from '../domain';

export function useMind() {
  const { value, loaded } = useStore(mindStore);
  const today = todayIso();
  const todays = momentsOn(value, today);
  return {
    loaded,
    today,
    data: value,
    todays,
    yesterday: summarize(momentsOn(value, addDays(today, -1))),
    week: weekLevels(value, today),
    helped: helpedMost(value, today),
    crisisDays: crisisDaysInARow(value, today),
  };
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Saves a moment now and gives its id (to add what helped afterwards). */
export async function logMoment(kinds: MomentKind[], level: number, note: string): Promise<string> {
  const id = newId();
  const now = new Date();
  await mindStore.update((d) =>
    addMoment(d, {
      id,
      date: todayIso(now),
      minute: now.getHours() * 60 + now.getMinutes(),
      kinds,
      level,
      note,
      helped: [],
    }),
  );
  return id;
}

export const forgetMoment = (id: string) => mindStore.update((d) => removeMoment(d, id));
export const markHelped = (id: string, helped: Skill[]) =>
  mindStore.update((d) => setHelped(d, id, helped));

/** Opens the phone app on a help number. */
export function call(number: '3114' | '112') {
  Linking.openURL(`tel:${number}`).catch(() => console.warn('Could not open the phone app.'));
}
