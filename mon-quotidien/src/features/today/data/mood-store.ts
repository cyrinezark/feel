import { createKvStore } from '@/lib/kv-store';

import { isMoodToday, type MoodToday } from '../domain';

export function parseMoodToday(json: string | null): MoodToday | null {
  if (json === null) return null;
  try {
    const value: unknown = JSON.parse(json);
    return isMoodToday(value) ? value : null;
  } catch {
    return null;
  }
}

/** Today's mood. Health data: kept on the phone only, never sent to the account. */
export const moodStore = createKvStore<MoodToday | null>('today.mood.v1', parseMoodToday, {
  sync: false,
});
