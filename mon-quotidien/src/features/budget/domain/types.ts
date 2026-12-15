import type { Cents } from '@/lib/money';
import type { IsoDate } from '@/lib/dates';

export type AccountKind = 'current' | 'savings';

export interface Account {
  id: string;
  name: string;
  kind: AccountKind;
}

/**
 * Kind of a category. It decides how a transaction counts in the budget:
 * - income / friends / fixed / variable: count in "left this month";
 * - transfer: moving money between your own accounts (En + savings, Fortuneo ↔ Revolut),
 *   never spending nor income.
 */
export type CategoryKind = 'income' | 'friends' | 'fixed' | 'variable' | 'transfer';

export interface Category {
  id: string;
  name: string;
  kind: CategoryKind;
}

export type TransactionStatus = 'booked' | 'pending';
export type TransactionSource = 'bank' | 'manual';

export interface Transaction {
  id: string;
  accountId: string;
  date: IsoDate;
  description: string;
  /** Negative for money out, positive for money in. */
  amount: Cents;
  status: TransactionStatus;
  source: TransactionSource;
  categoryId: string;
  /** true if the category was picked by hand: rules no longer overwrite it. */
  categoryLocked?: boolean;
  note?: string;
}

/** Known balance of an account on a date (from the bank or typed in). */
export interface BalanceAnchor {
  accountId: string;
  amount: Cents;
  /** "booked" transactions up to and including this date are already in `amount`. */
  asOf: IsoDate;
}

/** "Always put transactions containing <keyword> in <categoryId>". */
export interface CategoryRule {
  keyword: string;
  categoryId: string;
}

/** A cost that comes back every month on the same day (rent, phone, gym…). */
export interface FixedCost {
  id: string;
  name: string;
  /** Positive: how much leaves the account. */
  amount: Cents;
  /** 1–31. A day past the end of a short month means its last day. */
  dayOfMonth: number;
}
