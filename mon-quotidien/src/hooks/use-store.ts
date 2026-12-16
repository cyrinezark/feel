import { useEffect, useSyncExternalStore } from 'react';

import type { KvSnapshot, KvStore } from '@/lib/kv-store';

/** Reads a store (loading it once) and redraws when it changes. */
export function useStore<T>(store: KvStore<T>): KvSnapshot<T> {
  useEffect(() => {
    store.load().catch(() => console.warn(`${store.key} could not be loaded.`));
  }, [store]);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
