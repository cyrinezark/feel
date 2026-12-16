import { createKvStore } from '@/lib/kv-store';

import { isWakeUp, type WakeUp } from '../domain';

export function parseWakeUp(json: string | null): WakeUp | null {
  if (json === null) return null;
  try {
    const value: unknown = JSON.parse(json);
    return isWakeUp(value) ? value : null;
  } catch {
    return null;
  }
}

/** When "I'm up" was last tapped, kept on the phone. */
export const wakeStore = createKvStore<WakeUp | null>('today.wake.v1', parseWakeUp);
