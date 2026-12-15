import Storage from 'expo-sqlite/kv-store';

/** What a screen reads from a store. */
export interface KvSnapshot<T> {
  value: T;
  /** False until the saved value has been read from the phone. */
  loaded: boolean;
}

export interface KvStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => KvSnapshot<T>;
  /** Reads the saved value once; later calls reuse the same promise. */
  load: () => Promise<void>;
  /** Changes the value, updates every screen at once and saves to the phone. */
  update: (change: (value: T) => T) => Promise<void>;
  /** For tests only: forget the in-memory copy (simulates closing the app). */
  resetForTests: () => void;
}

/**
 * A value kept on the phone (expo-sqlite key-value store) with an in-memory copy,
 * so every screen sees the same value and redraws when it changes.
 * `parse` must cope with null (nothing saved yet) and damaged JSON.
 */
export function createKvStore<T>(key: string, parse: (json: string | null) => T): KvStore<T> {
  const initial: KvSnapshot<T> = { value: parse(null), loaded: false };
  // A new object on every change, so React redraws even when the value looks the same.
  let snapshot = initial;
  let loading: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snapshot,
    load() {
      loading ??= Storage.getItemAsync(key).then((json) => {
        snapshot = { value: parse(json), loaded: true };
        emit();
      });
      return loading;
    },
    async update(change) {
      const value = change(snapshot.value);
      snapshot = { ...snapshot, value };
      emit();
      await Storage.setItemAsync(key, JSON.stringify(value));
    },
    resetForTests() {
      snapshot = initial;
      loading = null;
      listeners.clear();
    },
  };
}
