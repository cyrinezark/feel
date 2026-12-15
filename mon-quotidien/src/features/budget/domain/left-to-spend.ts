import {
  addOneMonth,
  dayOfMonthIn,
  daysBetween,
  monthOf,
  nextMonth,
  startOfNextMonth,
  type IsoDate,
} from '@/lib/dates';
import { sumCents, type Cents } from '@/lib/money';
import type { FixedCost } from './types';

export interface LeftToSpendInput {
  today: IsoDate;
  /** Current balance of every account (savings included). */
  balances: readonly Cents[];
  fixedCosts: readonly FixedCost[];
  /** Date of the last CAF payment, if known. */
  lastIncomeDate?: IsoDate;
}

export interface UpcomingCost {
  cost: FixedCost;
  dueDate: IsoDate;
}

export interface LeftToSpend {
  /** Money on every account minus the fixed costs still to come. Can be negative. */
  amount: Cents;
  /** Money on every account. */
  total: Cents;
  /** Fixed costs still to come before the next income, by due date. */
  upcoming: readonly UpcomingCost[];
  /** Expected date of the next CAF payment, or null if unknown. */
  nextIncome: IsoDate | null;
  /** Days from today to the next income (at least 1), or null if unknown. */
  daysLeft: number | null;
  /** How much can be spent per day, rounded down; null when not meaningful. */
  perDay: Cents | null;
}

/** The next CAF payment is expected one month after the last one. */
export function nextIncomeDate(lastIncome: IsoDate): IsoDate {
  return addOneMonth(lastIncome);
}

/** Due dates of a monthly cost strictly after `after` and strictly before `before`. */
function dueDatesBetween(dayOfMonth: number, after: IsoDate, before: IsoDate): IsoDate[] {
  const dates: IsoDate[] = [];
  for (let month = monthOf(after); month <= monthOf(before); month = nextMonth(month)) {
    const due = dayOfMonthIn(month, dayOfMonth);
    if (due > after && due < before) dates.push(due);
  }
  return dates;
}

/**
 * Left to spend until the next CAF payment (spec 001).
 * Without a known CAF date, fixed costs are counted until the end of the month.
 */
export function leftToSpend(input: LeftToSpendInput): LeftToSpend {
  const { today, balances, fixedCosts, lastIncomeDate } = input;
  const nextIncome = lastIncomeDate ? nextIncomeDate(lastIncomeDate) : null;
  const windowEnd = nextIncome ?? startOfNextMonth(today);

  const upcoming = fixedCosts
    .flatMap((cost) =>
      dueDatesBetween(cost.dayOfMonth, today, windowEnd).map((dueDate) => ({ cost, dueDate })),
    )
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0));

  const total = sumCents(balances);
  const amount = total - sumCents(upcoming.map((u) => u.cost.amount));
  const daysLeft = nextIncome ? Math.max(1, daysBetween(today, nextIncome)) : null;
  const perDay = daysLeft !== null && amount > 0 ? Math.floor(amount / daysLeft) : null;

  return { amount, total, upcoming, nextIncome, daysLeft, perDay };
}
