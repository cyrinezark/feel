import { monthOf, type YearMonth } from '@/lib/dates';
import { sumCents, type Cents } from '@/lib/money';
import { categoriesById } from './categories';
import type { Category, CategoryKind, Transaction } from './types';

export interface MonthSummary {
  /** Money across all tracked accounts at the start of the month. */
  start: Cents;
  /** Money at the end of the month (or today, for the current month). */
  end: Cents;
  byKind: Record<CategoryKind, Cents>;
  byCategory: Record<string, Cents>;
  /**
   * Money in − money out for the month, excluding internal transfers and savings:
   * what the old Excel sheet called "remaining".
   */
  net: Cents;
}

/**
 * Explains the gap between "left this month" and the money actually on the accounts:
 *   end = start + net + byKind.transfer
 * (`byKind.transfer` is non-zero only if an account money came from is not tracked.)
 *
 * @param currentTotal current sum of the balances of all tracked accounts
 */
export function summarizeMonth(
  transactions: readonly Transaction[],
  month: YearMonth,
  currentTotal: Cents,
  categories: readonly Category[] | undefined = undefined,
): MonthSummary {
  const catalog = categoriesById(categories);
  const byKind: Record<CategoryKind, Cents> = {
    income: 0,
    friends: 0,
    fixed: 0,
    variable: 0,
    transfer: 0,
  };
  const byCategory: Record<string, Cents> = {};

  let afterMonth: Cents = 0;
  let inMonth: Cents = 0;
  for (const t of transactions) {
    const m = monthOf(t.date);
    if (m > month) afterMonth += t.amount;
    if (m !== month) continue;
    inMonth += t.amount;
    const kind = catalog.get(t.categoryId)?.kind ?? 'variable';
    byKind[kind] += t.amount;
    byCategory[t.categoryId] = (byCategory[t.categoryId] ?? 0) + t.amount;
  }

  const end = currentTotal - afterMonth;
  const net = sumCents([byKind.income, byKind.friends, byKind.fixed, byKind.variable]);
  return { start: end - inMonth, end, byKind, byCategory, net };
}
