import { todayIso, type IsoDate } from '@/lib/dates';
import type { Cents } from '@/lib/money';
import type { ManualAccount } from '../data/budget-settings';
import { updateBudget } from '../data/budget-store';
import type { FixedCost } from '../domain';

function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function save(change: Parameters<typeof updateBudget>[0]) {
  updateBudget(change).catch(() => console.warn('Budget settings could not be saved.'));
}

// Accounts

export function addAccount() {
  const account: ManualAccount = { id: newId(), name: '', balance: 0, asOf: todayIso() };
  save((s) => ({ ...s, accounts: [...s.accounts, account] }));
}

export function updateAccount(
  id: string,
  change: Partial<Pick<ManualAccount, 'name' | 'balance'>>,
) {
  save((s) => ({
    ...s,
    accounts: s.accounts.map((a) =>
      a.id === id ? { ...a, ...change, ...('balance' in change ? { asOf: todayIso() } : {}) } : a,
    ),
  }));
}

// Fixed costs

export function addFixedCost() {
  const cost: FixedCost = { id: newId(), name: '', amount: 0, dayOfMonth: 1 };
  save((s) => ({ ...s, fixedCosts: [...s.fixedCosts, cost] }));
}

export function updateFixedCost(
  id: string,
  change: Partial<Pick<FixedCost, 'name' | 'amount' | 'dayOfMonth'>>,
) {
  save((s) => ({
    ...s,
    fixedCosts: s.fixedCosts.map((c) => (c.id === id ? { ...c, ...change } : c)),
  }));
}

// Income

export function setLastIncomeDate(date: IsoDate) {
  save((s) => ({ ...s, lastIncomeDate: date }));
}

// Removing, with undo

export type Removed =
  | { kind: 'account'; item: ManualAccount; index: number }
  | { kind: 'fixedCost'; item: FixedCost; index: number };

function insertAt<T>(list: readonly T[], index: number, item: T): T[] {
  return [...list.slice(0, index), item, ...list.slice(index)];
}

export function removeAccount(account: ManualAccount, index: number): Removed {
  save((s) => ({ ...s, accounts: s.accounts.filter((a) => a.id !== account.id) }));
  return { kind: 'account', item: account, index };
}

export function removeFixedCost(cost: FixedCost, index: number): Removed {
  save((s) => ({ ...s, fixedCosts: s.fixedCosts.filter((c) => c.id !== cost.id) }));
  return { kind: 'fixedCost', item: cost, index };
}

export function undoRemove(removed: Removed) {
  if (removed.kind === 'account') {
    save((s) => ({ ...s, accounts: insertAt(s.accounts, removed.index, removed.item) }));
  } else {
    save((s) => ({ ...s, fixedCosts: insertAt(s.fixedCosts, removed.index, removed.item) }));
  }
}

/** Cents typed for a balance can be negative (overdraft); costs cannot. */
export function positiveCents(value: Cents | null): Cents | null {
  return value !== null && value >= 0 ? value : null;
}
