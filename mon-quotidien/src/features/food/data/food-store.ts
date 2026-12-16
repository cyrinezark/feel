import { parseJson } from '@/lib/json';
import { createKvStore } from '@/lib/kv-store';

import { readLog, readPantry } from '../domain';

/** What was eaten, water and goals. Health data: on this device only. */
export const foodLogStore = createKvStore('food.log.v1', (json) => readLog(parseJson(json)), {
  sync: false,
});

/** Pantry and grocery list: not health data, synced so the list is on every device. */
export const pantryStore = createKvStore('food.pantry.v1', (json) => readPantry(parseJson(json)));
