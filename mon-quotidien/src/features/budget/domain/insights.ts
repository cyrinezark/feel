import {
  addDays,
  daysBetween,
  monthOf,
  previousMonth,
  type IsoDate,
  type YearMonth,
} from '@/lib/dates';
import type { Cents } from '@/lib/money';

import { categoriesById, UNCATEGORIZED_ID } from './categories';
import type { Category, FixedCost, Transaction } from './types';

/**
 * What Feel works out by itself from the bank's transactions (spec 016): monthly costs,
 * the income date, spending this month and what looks unusual. Pure and deterministic.
 */

/** A description reduced to what stays the same each month: "PRLV FREE MOBILE 12/03 REF 88" → "free mobile". */
export function merchantKey(description: string): string {
  return description
    .toLocaleLowerCase('fr')
    .replace(
      /\b(prlv|prelevement|prélèvement|sepa|cb|carte|paiement|vir|virement|achat|du|de|ref|réf|fact|facture|ech|echeance)\b/g,
      ' ',
    )
    .replace(/[\d/.:#*_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 3)
    .join(' ');
}

const median = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? (sorted[mid] ?? 0) : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
};

const dayOf = (date: IsoDate) => Number(date.slice(8, 10));
const capitalised = (key: string) => key.replace(/(^|\s)\p{L}/gu, (c) => c.toLocaleUpperCase('fr'));

function isTransfer(t: Transaction, catalog: ReadonlyMap<string, Category>): boolean {
  return catalog.get(t.categoryId)?.kind === 'transfer';
}

/**
 * Money that leaves every month at about the same date and amount: the same merchant in at
 * least 2 of the last 3 months (never shops, groceries or eating out), amounts within 15 % (or €3), days within 5 of each other.
 */
export function detectFixedCosts(
  transactions: readonly Transaction[],
  today: IsoDate,
  categories?: readonly Category[],
): FixedCost[] {
  const catalog = categoriesById(categories);
  const since = addDays(today, -100);
  const groups = new Map<string, Transaction[]>();
  for (const t of transactions) {
    if (t.amount >= 0 || t.date < since || t.status !== 'booked' || isTransfer(t, catalog))
      continue;
    const key = merchantKey(t.description);
    if (key.length < 3) continue;
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  const costs: FixedCost[] = [];
  for (const [key, list] of groups) {
    // One payment per month (the biggest), for the months seen.
    const byMonth = new Map<YearMonth, Transaction>();
    for (const t of list) {
      const m = monthOf(t.date);
      const kept = byMonth.get(m);
      if (!kept || -t.amount > -kept.amount) byMonth.set(m, t);
    }
    // Everyday places (groceries, eating out, shops…) are never monthly bills.
    const everyday = list.some((t) => {
      const kind = catalog.get(t.categoryId)?.kind;
      return kind === 'variable' && t.categoryId !== UNCATEGORIZED_ID;
    });
    if (everyday || byMonth.size < 2) continue;
    const monthly = [...byMonth.values()];
    const amounts = monthly.map((t) => -t.amount);
    const usual = median(amounts);
    const steady = amounts.every((a) => Math.abs(a - usual) <= Math.max(300, usual * 0.15));
    const days = monthly.map((t) => dayOf(t.date));
    const sameDay = Math.max(...days) - Math.min(...days) <= 5;
    // Several payments a month to the same place (groceries) are not a fixed cost.
    const regular = list.length <= byMonth.size + 1;
    if (!steady || !sameDay || !regular) continue;
    costs.push({
      id: `auto:${key}`,
      name: capitalised(key),
      amount: Math.round(usual),
      dayOfMonth: Math.round(median(days)),
    });
  }
  return costs.sort((a, b) => a.dayOfMonth - b.dayOfMonth || a.name.localeCompare(b.name));
}

/**
 * The last income payment (CAF, salary): money in that the income rules recognise, or else
 * the biggest money in that came in at least 2 months in a row. Null when none is found.
 */
export function detectLastIncome(
  transactions: readonly Transaction[],
  categories?: readonly Category[],
): IsoDate | null {
  const catalog = categoriesById(categories);
  const moneyIn = transactions.filter(
    (t) => t.amount > 0 && t.status === 'booked' && !isTransfer(t, catalog),
  );
  const income = moneyIn.filter((t) => catalog.get(t.categoryId)?.kind === 'income');
  if (income.length > 0)
    return (
      income
        .map((t) => t.date)
        .sort()
        .at(-1) ?? null
    );
  // Fallback: the same payer, more than €100, in two different months.
  const byPayer = new Map<string, Transaction[]>();
  for (const t of moneyIn) {
    if (t.amount < 10_000) continue;
    const key = merchantKey(t.description);
    byPayer.set(key, [...(byPayer.get(key) ?? []), t]);
  }
  const regular = [...byPayer.values()].filter(
    (list) => new Set(list.map((t) => monthOf(t.date))).size >= 2,
  );
  const latest = regular
    .flat()
    .map((t) => t.date)
    .sort()
    .at(-1);
  return latest ?? null;
}

/** True for spending that counts as day-to-day: not a fixed cost, not a transfer, not income. */
function isDayToDay(
  t: Transaction,
  catalog: ReadonlyMap<string, Category>,
  fixedKeys: ReadonlySet<string>,
): boolean {
  if (t.amount >= 0) return false;
  const kind = catalog.get(t.categoryId)?.kind ?? 'variable';
  if (kind === 'transfer' || kind === 'fixed' || kind === 'income') return false;
  return !fixedKeys.has(merchantKey(t.description));
}

export interface MonthSpending {
  /** Day-to-day spending this month so far (positive). */
  spent: Cents;
  /** Same thing last month, up to the same day. */
  lastMonthSoFar: Cents;
  /** Spending of each day of the month so far, day 1 first. */
  days: Cents[];
  /** Spending per category this month, biggest first. */
  byCategory: { categoryId: string; amount: Cents }[];
}

export function monthSpending(
  transactions: readonly Transaction[],
  today: IsoDate,
  fixedCosts: readonly FixedCost[] = [],
  categories?: readonly Category[],
): MonthSpending {
  const catalog = categoriesById(categories);
  const fixedKeys = new Set(fixedCosts.map((c) => merchantKey(c.name)));
  const month = monthOf(today);
  const last = previousMonth(month);
  const dayToday = dayOf(today);
  const days: Cents[] = Array.from({ length: dayToday }, () => 0);
  const byCategory = new Map<string, Cents>();
  let spent = 0;
  let lastMonthSoFar = 0;
  for (const t of transactions) {
    if (!isDayToDay(t, catalog, fixedKeys)) continue;
    const m = monthOf(t.date);
    const d = dayOf(t.date);
    if (m === month && t.date <= today) {
      spent += -t.amount;
      days[d - 1] = (days[d - 1] ?? 0) - t.amount;
      byCategory.set(t.categoryId, (byCategory.get(t.categoryId) ?? 0) - t.amount);
    } else if (m === last && d <= dayToday) {
      lastMonthSoFar += -t.amount;
    }
  }
  return {
    spent,
    lastMonthSoFar,
    days,
    byCategory: [...byCategory.entries()]
      .map(([categoryId, amount]) => ({ categoryId, amount }))
      .sort((a, b) => b.amount - a.amount),
  };
}

/** Change from last month at the same date, in whole percent; null without last month. */
export function changeFromLastMonth(spending: MonthSpending): number | null {
  if (spending.lastMonthSoFar === 0) return null;
  return Math.round(((spending.spent - spending.lastMonthSoFar) / spending.lastMonthSoFar) * 100);
}

export type Unusual =
  | { kind: 'twice'; transaction: Transaction }
  | { kind: 'big'; transaction: Transaction; usual: Cents }
  | { kind: 'new'; cost: FixedCost }
  | { kind: 'toSort'; count: number };

/**
 * Things worth a look, never a judgement: the same payment twice on a day, a payment much
 * bigger than usual at that place, a new monthly cost, and payments that could not be sorted.
 * Only the last 14 days count.
 */
export function findUnusual(
  transactions: readonly Transaction[],
  today: IsoDate,
  fixedCosts: readonly FixedCost[],
  seenCosts: readonly string[] = [],
): Unusual[] {
  const recent = transactions.filter(
    (t) =>
      t.amount < 0 && t.status === 'booked' && daysBetween(t.date, today) <= 14 && t.date <= today,
  );
  const found: Unusual[] = [];
  const seen = new Set<string>();
  for (const t of recent) {
    const twin = `${t.date}|${t.amount}|${merchantKey(t.description)}`;
    if (seen.has(twin)) found.push({ kind: 'twice', transaction: t });
    seen.add(twin);
  }
  const older = transactions.filter((t) => t.amount < 0 && daysBetween(t.date, today) > 14);
  for (const t of recent) {
    const key = merchantKey(t.description);
    const before = older.filter((o) => merchantKey(o.description) === key).map((o) => -o.amount);
    if (before.length < 3) continue;
    const usual = median(before);
    if (-t.amount >= usual * 2 && -t.amount - usual >= 2000) {
      found.push({ kind: 'big', transaction: t, usual: Math.round(usual) });
    }
  }
  for (const cost of fixedCosts) found.push({ kind: 'new', cost });
  const shown = found.filter((u) => !seenCosts.includes(unusualKey(u)));
  const toSort = recent.filter((t) => t.categoryId === UNCATEGORIZED_ID).length;
  if (toSort > 0) shown.push({ kind: 'toSort', count: toSort });
  return shown;
}

/** A stable id for something shown in "Worth a look", so "It's fine" hides it for good. */
export function unusualKey(u: Unusual): string {
  switch (u.kind) {
    case 'twice':
      return `twice:${u.transaction.id}`;
    case 'big':
      return `big:${u.transaction.id}`;
    case 'new':
      return u.cost.id;
    case 'toSort':
      return 'toSort';
  }
}
