import Storage from 'expo-sqlite/kv-store';

import { EMPTY_SETTINGS, parseBudgetSettings, type BudgetSettings } from './budget-settings';

const KEY = 'budget.settings.v1';

/**
 * Budget settings kept on the phone (expo-sqlite key-value store), with an in-memory
 * copy so every screen sees the same values and updates at once.
 */
let current: BudgetSettings = EMPTY_SETTINGS;
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeBudget(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getBudgetSnapshot(): BudgetSettings {
  return current;
}

export function isBudgetLoaded(): boolean {
  return loaded;
}

/** Loads the saved settings once; later calls reuse the same promise. */
export function loadBudget(): Promise<void> {
  loading ??= Storage.getItemAsync(KEY).then((json) => {
    current = parseBudgetSettings(json);
    loaded = true;
    emit();
  });
  return loading;
}

/** Changes the settings, updates every screen and saves to the phone. */
export async function updateBudget(change: (settings: BudgetSettings) => BudgetSettings) {
  current = change(current);
  emit();
  await Storage.setItemAsync(KEY, JSON.stringify(current));
}

/** For tests only: forget the in-memory copy. */
export function resetBudgetStoreForTests() {
  current = EMPTY_SETTINGS;
  loaded = false;
  loading = null;
  listeners.clear();
}
