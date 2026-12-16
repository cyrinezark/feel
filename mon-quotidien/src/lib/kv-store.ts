import { textStorage } from './storage';

/** What a screen reads from a store. */
export interface KvSnapshot<T> {
  value: T;
  /** False until the saved value has been read from the device. */
  loaded: boolean;
}

export interface KvStore<T> {
  key: string;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => KvSnapshot<T>;
  /** Reads the saved value once; later calls reuse the same promise. */
  load: () => Promise<void>;
  /** Changes the value, updates every screen at once and saves to the device. */
  update: (change: (value: T) => T) => Promise<void>;
  /** When the value last changed on this device (ISO time), or null if never. */
  getUpdatedAt: () => string | null;
  /** The value as saved text, for syncing with the account. */
  toJson: () => string;
  /** Takes a newer value from the account without counting it as a local change. */
  applyRemote: (json: string, updatedAt: string) => Promise<void>;
  /** For tests only: forget the in-memory copy (simulates closing the app). */
  resetForTests: () => void;
}

/** What the account sync needs from a store (no knowledge of its value type). */
export type SyncableStore = Pick<
  KvStore<unknown>,
  'key' | 'load' | 'getUpdatedAt' | 'toJson' | 'applyRemote'
>;

/** Every store, so the account sync can go through them all. */
const registry = new Map<string, SyncableStore>();
const changeListeners = new Set<(key: string) => void>();

export function allStores(): SyncableStore[] {
  return [...registry.values()];
}

/** Called after any local change (used to push it to the account). */
export function onAnyLocalChange(listener: (key: string) => void): () => void {
  changeListeners.add(listener);
  return () => changeListeners.delete(listener);
}

const metaKey = (key: string) => `${key}::updatedAt`;

/**
 * A value kept on the device (see storage.ts) with an in-memory copy,
 * so every screen sees the same value and redraws when it changes.
 * `parse` must cope with null (nothing saved yet) and damaged JSON.
 */
export function createKvStore<T>(
  key: string,
  parse: (json: string | null) => T,
  options: { sync: boolean } = { sync: true },
): KvStore<T> {
  const initial: KvSnapshot<T> = { value: parse(null), loaded: false };
  // A new object on every change, so React redraws even when the value looks the same.
  let snapshot = initial;
  let updatedAt: string | null = null;
  let loading: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const store: KvStore<T> = {
    key,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    getUpdatedAt: () => updatedAt,
    toJson: () => JSON.stringify(snapshot.value),
    load() {
      loading ??= Promise.all([
        textStorage.getItemAsync(key),
        textStorage.getItemAsync(metaKey(key)),
      ]).then(([json, at]) => {
        snapshot = { value: parse(json), loaded: true };
        updatedAt = at;
        emit();
      });
      return loading;
    },
    async update(change) {
      const value = change(snapshot.value);
      snapshot = { ...snapshot, value };
      updatedAt = new Date().toISOString();
      emit();
      await textStorage.setItemAsync(key, JSON.stringify(value));
      await textStorage.setItemAsync(metaKey(key), updatedAt);
      for (const listener of changeListeners) listener(key);
    },
    async applyRemote(json, at) {
      snapshot = { value: parse(json), loaded: true };
      updatedAt = at;
      emit();
      await textStorage.setItemAsync(key, json);
      await textStorage.setItemAsync(metaKey(key), at);
    },
    resetForTests() {
      snapshot = initial;
      updatedAt = null;
      loading = null;
      listeners.clear();
    },
  };
  // Health data stays on the phone: such stores are never sent to the account.
  if (options.sync) registry.set(key, store);
  return store;
}
