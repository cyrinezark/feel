import { createKvStore } from '@/lib/kv-store';

import { parseBudgetSettings } from './budget-settings';

/** Budget settings kept on the phone, shared by every screen. */
const store = createKvStore('budget.settings.v1', parseBudgetSettings);

export const subscribeBudget = store.subscribe;
export const getBudgetSnapshot = store.getSnapshot;
export const loadBudget = store.load;
export const updateBudget = store.update;
export const resetBudgetStoreForTests = store.resetForTests;
