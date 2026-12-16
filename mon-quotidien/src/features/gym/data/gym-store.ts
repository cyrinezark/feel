import { createKvStore } from '@/lib/kv-store';
import { parseJson } from '@/lib/json';

import { readGym } from '../domain';

/** Gym days, sessions and trained days. Health data: on the phone only. */
export const gymStore = createKvStore('gym.v1', (json) => readGym(parseJson(json)), {
  sync: false,
});
