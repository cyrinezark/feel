import { createKvStore } from '@/lib/kv-store';
import { parseJson } from '@/lib/json';

import { readMeds, readTaken } from '../domain';

/** The meds list. Health data: on the phone only. */
export const medsStore = createKvStore('meds.list.v1', (json) => readMeds(parseJson(json)), {
  sync: false,
});

/** What was ticked today. Health data: on the phone only. */
export const takenStore = createKvStore('meds.taken.v1', (json) => readTaken(parseJson(json)), {
  sync: false,
});
