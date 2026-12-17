import { isRecord } from '@/lib/guards';
import { parseJson } from '@/lib/json';
import { createKvStore } from '@/lib/kv-store';

import { NO_SHARE, type ShareState } from '../domain';

function readShare(value: unknown): ShareState {
  if (!isRecord(value) || typeof value.shareId !== 'string' || !Array.isArray(value.members))
    return NO_SHARE;
  return {
    shareId: value.shareId,
    members: value.members.flatMap((m) =>
      isRecord(m) && typeof m.name === 'string'
        ? [{ name: m.name.slice(0, 40), me: m.me === true }]
        : [],
    ),
  };
}

/** Who this account shares the home with, as last read from the server. Not synced itself. */
export const shareStore = createKvStore('share.v1', (json) => readShare(parseJson(json)), {
  sync: false,
});
