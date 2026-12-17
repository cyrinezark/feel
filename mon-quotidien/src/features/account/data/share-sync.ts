import { allStores, type SyncableStore } from '@/lib/kv-store';

import { isSharedKey } from '../domain';
import type { ShareApi } from './share-api';
import { shareStore } from './share-store';
import { pushOne, syncAll, type Cloud } from './sync';

const shareId = () => shareStore.getSnapshot().value.shareId;

/**
 * Which values go where: in a shared home, the grocery list, pantry and chores go to the home;
 * everything else (and everything when not sharing) to the person's own account.
 */
export function split(stores: SyncableStore[], sharing: boolean) {
  return {
    own: sharing ? stores.filter((s) => !isSharedKey(s.key)) : stores,
    shared: sharing ? stores.filter((s) => isSharedKey(s.key)) : [],
  };
}

/** Reads who the home is shared with, then brings everything up to date. */
export async function syncEverything(
  api: ShareApi,
  own: Cloud,
  stores = allStores(),
): Promise<void> {
  await shareStore.load();
  const state = await api.load().catch(() => shareStore.getSnapshot().value);
  await shareStore.update(() => state);
  const parts = split(stores, state.shareId !== null);
  await syncAll(own, parts.own);
  if (state.shareId) await syncAll(api.cloud(state.shareId), parts.shared);
}

/** Sends one value that just changed on this device to the right place. */
export async function pushChange(
  api: ShareApi,
  own: Cloud,
  key: string,
  stores = allStores(),
): Promise<void> {
  const id = shareId();
  if (id && isSharedKey(key)) await pushOne(api.cloud(id), key, stores);
  else await pushOne(own, key, stores);
}

/** Takes what someone else just changed in the shared home. */
export async function pullShared(api: ShareApi, stores = allStores()): Promise<void> {
  const id = shareId();
  if (!id) return;
  await syncAll(api.cloud(id), split(stores, true).shared);
}

/**
 * After joining: the home's lists replace this phone's own (the person joins an existing
 * home, they don't overwrite it). Lists the home does not have yet are sent.
 */
export async function adoptShared(
  api: ShareApi,
  shareIdToJoin: string,
  stores = allStores(),
): Promise<void> {
  const shared = split(stores, true).shared;
  await Promise.all(shared.map((s) => s.load()));
  const cloud = api.cloud(shareIdToJoin);
  const remote = new Map((await cloud.fetchAll()).map((r) => [r.key, r]));
  const missing = [];
  for (const store of shared) {
    const row = remote.get(store.key);
    if (row) await store.applyRemote(row.json, row.updatedAt);
    else
      missing.push({
        key: store.key,
        json: store.toJson(),
        updatedAt: store.getUpdatedAt() ?? new Date().toISOString(),
      });
  }
  if (missing.length > 0) await cloud.upsert(missing);
}

export type { ShareApi };
