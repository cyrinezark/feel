import { parseJson } from '@/lib/json';
import { createKvStore } from '@/lib/kv-store';

import { readGoal } from '../domain';

/** The savings goal (spec 033). Money stays on this device, like the bank data. */
export const goalStore = createKvStore('budget.goal.v1', (json) => readGoal(parseJson(json)), {
  sync: false,
});
