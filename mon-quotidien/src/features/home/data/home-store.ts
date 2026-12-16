import { parseJson } from '@/lib/json';
import { createKvStore } from '@/lib/kv-store';

import { readHome } from '../domain';

/** Home chores. Not health data: synced with the account so every device agrees. */
export const homeStore = createKvStore('home.v1', (json) => readHome(parseJson(json)));
