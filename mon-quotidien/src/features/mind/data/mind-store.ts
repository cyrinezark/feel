import { parseJson } from '@/lib/json';
import { createKvStore } from '@/lib/kv-store';

import { readMind } from '../domain';

/** Moments and what helped. Health data: on this device only, never synced. */
export const mindStore = createKvStore('mind.v1', (json) => readMind(parseJson(json)), {
  sync: false,
});
