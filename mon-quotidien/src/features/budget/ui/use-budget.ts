import { useEffect, useMemo, useSyncExternalStore } from 'react';

import { useStore } from '@/hooks/use-store';
import { todayIso } from '@/lib/dates';

import { bankApi } from '../data/bank-api';
import { bankStore } from '../data/bank-store';
import { syncBank } from '../data/bank-sync';
import { getBudgetSnapshot, loadBudget, subscribeBudget } from '../data/budget-store';
import {
  changeFromLastMonth,
  detectFixedCosts,
  detectLastIncome,
  findUnusual,
  leftToSpend,
  monthSpending,
  type LeftToSpend,
} from '../domain';

/** Budget settings typed by hand, shared by every screen and updated live. */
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

/** Starts a bank sync in the background when the data is more than 4 hours old. */
export function useBankSync() {
  const { value } = useStore(bankStore);
  const linked = value.connections.length > 0;
  useEffect(() => {
    if (!linked) return;
    syncBank(bankApi, todayIso()).catch(() => console.warn('Bank sync failed.'));
  }, [linked]);
}

/**
 * Everything the Money screen shows (spec 016). With a bank linked, it all comes from the
 * bank: balances, monthly costs and the income date are found, nothing is typed.
 * Without one, the amounts typed by hand are used.
 */
export function useMoney() {
  const { settings, loaded: settingsLoaded } = useBudgetSettings();
  const { value: bank, loaded: bankLoaded } = useStore(bankStore);
  const today = todayIso();
  const linked = bank.connections.length > 0;

  return useMemo(() => {
    const accounts = linked
      ? bank.connections.flatMap((c) =>
          c.accounts.map((a) => ({ ...a, balance: bank.balances[a.uid] ?? null })),
        )
      : [];
    const fixedCosts = linked ? detectFixedCosts(bank.transactions, today) : settings.fixedCosts;
    const detectedIncome = linked ? detectLastIncome(bank.transactions) : null;
    const lastIncomeDate = detectedIncome ?? settings.lastIncomeDate;
    const balances = linked
      ? accounts.flatMap((a) => (a.balance === null ? [] : [a.balance]))
      : settings.accounts.map((a) => a.balance);
    const left: LeftToSpend = leftToSpend({ today, balances, fixedCosts, lastIncomeDate });
    const spending = monthSpending(bank.transactions, today, fixedCosts);
    const validUntil = bank.connections.map((c) => c.validUntil).sort()[0] ?? null;
    return {
      loaded: settingsLoaded && bankLoaded,
      linked,
      accounts,
      fixedCosts,
      left,
      incomeFound: detectedIncome !== null,
      lastIncomeDate,
      spending,
      change: changeFromLastMonth(spending),
      unusual: linked ? findUnusual(bank.transactions, today, fixedCosts, bank.seenCosts) : [],
      transactions: bank.transactions,
      syncedAt: bank.syncedAt,
      validUntil,
      hasMoney: linked || settings.accounts.length > 0,
    };
  }, [bank, settings, settingsLoaded, bankLoaded, linked, today]);
}

/** Left to spend for today, or null until loaded. */
export function useLeftToSpend(): { result: LeftToSpend | null; hasAccounts: boolean } {
  const money = useMoney();
  return { result: money.loaded ? money.left : null, hasAccounts: money.hasMoney };
}
