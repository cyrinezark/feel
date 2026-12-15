import { allStores, type SyncableStore } from '@/lib/kv-store';

import { planSync } from '../domain';

/** One saved value in the account. `json` is the value as text, like on the device. */
export interface CloudRow {
  key: string;
  json: string;
  updatedAt: string;
}

/** The account's storage, kept abstract so it can be tested without a server. */
export interface Cloud {
  fetchAll: () => Promise<CloudRow[]>;
  upsert: (rows: CloudRow[]) => Promise<void>;
}

/** Brings this device and the account to the same values, most recent change winning. */
export async function syncAll(cloud: Cloud, stores: SyncableStore[] = allStores()): Promise<void> {
  await Promise.all(stores.map((store) => store.load()));
  const remote = new Map((await cloud.fetchAll()).map((row) => [row.key, row]));
  const toPush: CloudRow[] = [];
  for (const store of stores) {
    const row = remote.get(store.key);
    const localAt = store.getUpdatedAt();
    const action = planSync(localAt, row?.updatedAt ?? null);
    if (action === 'pull' && row) await store.applyRemote(row.json, row.updatedAt);
    if (action === 'push' && localAt) {
      toPush.push({ key: store.key, json: store.toJson(), updatedAt: localAt });
    }
  }
  if (toPush.length > 0) await cloud.upsert(toPush);
}

/** Sends one value right after it changed on this device. */
export async function pushOne(
  cloud: Cloud,
  key: string,
  stores: SyncableStore[] = allStores(),
): Promise<void> {
  const store = stores.find((s) => s.key === key);
  const at = store?.getUpdatedAt();
  if (!store || !at) return;
  await cloud.upsert([{ key, json: store.toJson(), updatedAt: at }]);
}
