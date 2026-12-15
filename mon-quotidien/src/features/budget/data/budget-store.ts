import Storage from 'expo-sqlite/kv-store';

import { EMPTY_SETTINGS, parseBudgetSettings, type BudgetSettings } from './budget-settings';

const KEY = 'budget.settings.v1';

/**
 * Budget settings kept on the phone (expo-sqlite key-value store), with an in-memory
 * copy so every screen sees the same values and updates at once.
 */
export interface BudgetState {
  settings: BudgetSettings;
  /** False until the saved settings have been read from the phone. */
  loaded: boolean;
}

const INITIAL: BudgetState = { settings: EMPTY_SETTINGS, loaded: false };

// A new object on every change, so React redraws even when the settings look the same.
let state: BudgetState = INITIAL;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeBudget(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getBudgetSnapshot(): BudgetState {
  return state;
}

/** Loads the saved settings once; later calls reuse the same promise. */
export function loadBudget(): Promise<void> {
  loading ??= Storage.getItemAsync(KEY).then((json) => {
    state = { settings: parseBudgetSettings(json), loaded: true };
    emit();
  });
  return loading;
}

/** Changes the settings, updates every screen and saves to the phone. */
export async function updateBudget(change: (settings: BudgetSettings) => BudgetSettings) {
  const settings = change(state.settings);
  state = { ...state, settings };
  emit();
  await Storage.setItemAsync(KEY, JSON.stringify(settings));
}

/** For tests only: forget the in-memory copy. */
export function resetBudgetStoreForTests() {
  state = INITIAL;
  loading = null;
  listeners.clear();
}
