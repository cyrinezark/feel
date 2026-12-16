import { isIsoDate, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';
import { parseJson } from '@/lib/json';
import { createKvStore } from '@/lib/kv-store';

import type { BankAccount, CategoryRule, Transaction } from '../domain';

/**
 * What the bank sent (spec 016), kept on this device only: never synced to the account,
 * the server keeps no amounts either.
 */
export interface BankConnection {
  sessionId: string;
  bank: string;
  /** ISO time after which the bank asks to renew access. */
  validUntil: string;
  accounts: BankAccount[];
}

export interface BankState {
  connections: BankConnection[];
  /** Latest balance of each account, in cents, by account uid. */
  balances: Record<string, number>;
  transactions: Transaction[];
  /** ISO time of the last successful sync. */
  syncedAt: string | null;
  /** Monthly costs already shown as "new" (their ids). */
  seenCosts: string[];
  /** "Always put <keyword> in <category>", picked by the person. */
  rules: CategoryRule[];
  /** A connection started at the bank and not finished yet. */
  pending: { state: string; bank: string } | null;
}

export const EMPTY_BANK: BankState = {
  connections: [],
  balances: {},
  transactions: [],
  syncedAt: null,
  seenCosts: [],
  rules: [],
  pending: null,
};

const str = (v: unknown): v is string => typeof v === 'string';
const int = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);

function readAccount(v: unknown): BankAccount | null {
  if (!isRecord(v) || !str(v.uid) || !str(v.name) || !str(v.ibanEnd) || !str(v.bank)) return null;
  return { uid: v.uid, name: v.name, ibanEnd: v.ibanEnd, bank: v.bank };
}

function readConnection(v: unknown): BankConnection | null {
  if (!isRecord(v) || !str(v.sessionId) || !str(v.bank) || !str(v.validUntil)) return null;
  const accounts = Array.isArray(v.accounts) ? v.accounts.map(readAccount) : [];
  return {
    sessionId: v.sessionId,
    bank: v.bank,
    validUntil: v.validUntil,
    accounts: accounts.filter((a): a is BankAccount => a !== null),
  };
}

export function readSavedTransaction(v: unknown): Transaction | null {
  if (!isRecord(v) || !str(v.id) || !str(v.accountId) || !str(v.description)) return null;
  if (!str(v.date) || !isIsoDate(v.date) || !int(v.amount) || !str(v.categoryId)) return null;
  const date: IsoDate = v.date;
  return {
    id: v.id,
    accountId: v.accountId,
    date,
    description: v.description,
    amount: v.amount,
    status: v.status === 'pending' ? 'pending' : 'booked',
    source: v.source === 'manual' ? 'manual' : 'bank',
    categoryId: v.categoryId,
    ...(v.categoryLocked === true ? { categoryLocked: true } : {}),
  };
}

function list<T>(v: unknown, read: (item: unknown) => T | null): T[] {
  return Array.isArray(v) ? v.map(read).filter((x): x is T => x !== null) : [];
}

export function parseBankState(json: string | null): BankState {
  const data = parseJson(json);
  if (!isRecord(data)) return EMPTY_BANK;
  const balances: Record<string, number> = {};
  if (isRecord(data.balances)) {
    for (const [uid, cents] of Object.entries(data.balances)) if (int(cents)) balances[uid] = cents;
  }
  const pending =
    isRecord(data.pending) && str(data.pending.state) && str(data.pending.bank)
      ? { state: data.pending.state, bank: data.pending.bank }
      : null;
  return {
    connections: list(data.connections, readConnection),
    balances,
    transactions: list(data.transactions, readSavedTransaction),
    syncedAt: str(data.syncedAt) ? data.syncedAt : null,
    seenCosts: list(data.seenCosts, (v) => (str(v) ? v : null)),
    rules: list(data.rules, (v) =>
      isRecord(v) && str(v.keyword) && str(v.categoryId)
        ? { keyword: v.keyword, categoryId: v.categoryId }
        : null,
    ),
    pending,
  };
}

export const bankStore = createKvStore('budget.bank.v1', parseBankState, { sync: false });
