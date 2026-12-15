import { useEffect, useMemo, useSyncExternalStore } from 'react';

import { todayIso } from '@/lib/dates';
import { getBudgetSnapshot, loadBudget, subscribeBudget } from '../data/budget-store';
import { leftToSpend, type LeftToSpend } from '../domain';

/** Budget settings, shared by every screen and updated live. */
export function useBudgetSettings() {
  useEffect(() => {
    loadBudget().catch(() => {
      // No details logged on purpose: the settings contain amounts.
      console.warn('Budget settings could not be loaded.');
    });
  }, []);
  const { value: settings, loaded } = useSyncExternalStore(
    subscribeBudget,
    getBudgetSnapshot,
    getBudgetSnapshot,
  );
  return { settings, loaded };
}

/** Left to spend for today, or null until the settings are loaded. */
export function useLeftToSpend(): { result: LeftToSpend | null; hasAccounts: boolean } {
  const { settings, loaded } = useBudgetSettings();
  const today = todayIso();

  const result = useMemo(
    () =>
      leftToSpend({
        today,
        balances: settings.accounts.map((a) => a.balance),
        fixedCosts: settings.fixedCosts,
        lastIncomeDate: settings.lastIncomeDate,
      }),
    [settings, today],
  );

  return { result: loaded ? result : null, hasAccounts: settings.accounts.length > 0 };
}
