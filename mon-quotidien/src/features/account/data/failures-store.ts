import { parseJson } from '@/lib/json';
import { createKvStore } from '@/lib/kv-store';

import { readFailures } from '../domain';

/** Times of recent wrong passwords on this device (never sent anywhere). */
export const failuresStore = createKvStore(
  'account.failures.v1',
  (json) => readFailures(parseJson(json)),
  { sync: false },
);
