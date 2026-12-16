import { createKvStore } from '@/lib/kv-store';
import { parseJson } from '@/lib/json';

import { readHealth, readProfile } from '../domain';

/** Name, wake-up, work days and modules: follows the account. */
export const profileStore = createKvStore('profile.v1', (json) => readProfile(parseJson(json)));

/** Gender, cycle, hormones, habits and Mind profiles: health data, on the phone only. */
export const healthStore = createKvStore(
  'profile.health.v1',
  (json) => readHealth(parseJson(json)),
  {
    sync: false,
  },
);
