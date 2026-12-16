import { isIsoDate, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';
import type { Cents } from '@/lib/money';

import { categorize } from './categorize';
import type { CategoryRule, Transaction } from './types';

/**
 * Reading what the bank sends through Enable Banking (spec 016). Everything is checked
 * field by field: a strange answer gives fewer transactions, never a crash.
 */

/** A bank account linked through Enable Banking. */
export interface BankAccount {
  /** Enable Banking's id for the account (used to fetch balances and transactions). */
  uid: string;
  name: string;
  /** Last 4 characters of the IBAN, to tell accounts apart without showing it. */
  ibanEnd: string;
  bank: string;
}

/** "123.45" or "-12.3" → cents, exactly (never through floating point). */
export function amountToCents(amount: unknown): Cents | null {
  if (typeof amount === 'number' && Number.isFinite(amount)) return Math.round(amount * 100);
  if (typeof amount !== 'string') return null;
  const match = /^([-+]?)(\d+)(?:\.(\d{1,2}))?$/.exec(amount.trim());
  if (!match) return null;
  const [, sign, whole, part = ''] = match;
  const cents = Number(whole) * 100 + Number(part.padEnd(2, '0'));
  return sign === '-' ? -cents : cents;
}

export function readSessionAccounts(value: unknown, bank: string): BankAccount[] {
  if (!isRecord(value) || !Array.isArray(value.accounts)) return [];
  return value.accounts.flatMap((account): BankAccount[] => {
    if (!isRecord(account) || typeof account.uid !== 'string') return [];
    const id = isRecord(account.account_id) ? account.account_id : {};
    const iban = typeof id.iban === 'string' ? id.iban.replace(/\s/g, '') : '';
    const name =
      typeof account.name === 'string' && account.name.trim()
        ? account.name.trim()
        : typeof account.product === 'string'
          ? account.product
          : bank;
    return [{ uid: account.uid, name: name.slice(0, 60), ibanEnd: iban.slice(-4), bank }];
  });
}

/** Which balance to trust first: available now, then booked, then the others. */
const BALANCE_ORDER = [
  'ITAV',
  'CLAV',
  'XPCD',
  'ITBD',
  'CLBD',
  'OPAV',
  'OPBD',
  'PRCD',
  'VALU',
  'OTHR',
  'INFO',
];

/** The account's balance in euros, as cents; null when the bank sent none in euros. */
export function readBalance(value: unknown): Cents | null {
  if (!isRecord(value) || !Array.isArray(value.balances)) return null;
  const euros = value.balances.flatMap((b) => {
    if (!isRecord(b) || !isRecord(b.balance_amount)) return [];
    if (b.balance_amount.currency !== 'EUR') return [];
    const cents = amountToCents(b.balance_amount.amount);
    const type = typeof b.balance_type === 'string' ? b.balance_type : 'OTHR';
    return cents === null ? [] : [{ cents, rank: BALANCE_ORDER.indexOf(type) }];
  });
  euros.sort((a, b) => (a.rank < 0 ? 99 : a.rank) - (b.rank < 0 ? 99 : b.rank));
  return euros[0]?.cents ?? null;
}

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const nameOf = (v: unknown) => (isRecord(v) ? text(v.name) : '');

/** What the transaction says, for people: the other party, else the bank's wording. */
function describe(t: Record<string, unknown>, out: boolean): string {
  const party = out ? nameOf(t.creditor) : nameOf(t.debtor);
  const info = Array.isArray(t.remittance_information)
    ? t.remittance_information.map(text).filter(Boolean).join(' ')
    : text(t.remittance_information);
  return (party || info || text(t.note) || '—').replace(/\s+/g, ' ').slice(0, 120);
}

/** Turns one page of bank transactions into Feel transactions, categorised. */
export function readTransactions(
  value: unknown,
  accountId: string,
  rules: readonly CategoryRule[] = [],
): Transaction[] {
  if (!isRecord(value) || !Array.isArray(value.transactions)) return [];
  return value.transactions.flatMap((t, index): Transaction[] => {
    if (!isRecord(t) || !isRecord(t.transaction_amount)) return [];
    if (t.transaction_amount.currency !== 'EUR') return [];
    const raw = amountToCents(t.transaction_amount.amount);
    const date = [t.booking_date, t.value_date, t.transaction_date].find(
      (d): d is IsoDate => typeof d === 'string' && isIsoDate(d),
    );
    if (raw === null || !date) return [];
    const out =
      t.credit_debit_indicator === 'DBIT' || (t.credit_debit_indicator !== 'CRDT' && raw < 0);
    const amount = out ? -Math.abs(raw) : Math.abs(raw);
    const description = describe(t, out);
    const ref = text(t.transaction_id) || text(t.entry_reference);
    return [
      {
        id: `${accountId}:${ref || `${date}:${amount}:${description}:${index}`}`,
        accountId,
        date,
        description,
        amount,
        status: t.status === 'PDNG' ? 'pending' : 'booked',
        source: 'bank',
        categoryId: categorize(description, rules),
      },
    ];
  });
}

export function readContinuation(value: unknown): string | null {
  return isRecord(value) && typeof value.continuation_key === 'string' && value.continuation_key
    ? value.continuation_key
    : null;
}

/**
 * Puts newly fetched transactions together with the known ones: same id → the new one wins
 * (a pending payment becomes booked), but a category picked by hand is kept.
 */
export function mergeTransactions(
  known: readonly Transaction[],
  fetched: readonly Transaction[],
): Transaction[] {
  const byId = new Map(known.map((t) => [t.id, t]));
  for (const t of fetched) {
    const old = byId.get(t.id);
    byId.set(
      t.id,
      old?.categoryLocked ? { ...t, categoryId: old.categoryId, categoryLocked: true } : t,
    );
  }
  // A pending payment that is now booked comes back with another id: drop the pending one.
  const booked = [...byId.values()].filter((t) => t.status === 'booked');
  const list = [...byId.values()].filter(
    (t) =>
      t.status === 'booked' ||
      !booked.some(
        (b) =>
          b.accountId === t.accountId &&
          b.amount === t.amount &&
          b.description === t.description &&
          b.date >= t.date,
      ),
  );
  return list.sort((a, b) =>
    a.date === b.date ? a.id.localeCompare(b.id) : b.date.localeCompare(a.date),
  );
}
