import { createKvStore } from '@/lib/kv-store';
import { parseJson } from '@/lib/json';

import { readStarts, readSymptomLog } from '../domain';

/** Logged period starts. Health data: on the phone only. */
export const startsStore = createKvStore('cycle.starts.v1', (json) => readStarts(parseJson(json)), {
  sync: false,
});

/** Symptoms per day. Health data: on the phone only. */
export const symptomStore = createKvStore(
  'cycle.symptoms.v1',
  (json) => readSymptomLog(parseJson(json)),
  { sync: false },
);
