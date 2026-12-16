import { addDays, type IsoDate } from '@/lib/dates';

import {
  categorize,
  merchantKey,
  mergeTransactions,
  readBalance,
  readSessionAccounts,
  readTransactions,
  type Transaction,
} from '../domain';
import type { BankApi } from './bank-api';
import { bankStore, EMPTY_BANK, type BankConnection } from './bank-store';

/** The steps of the bank connection (spec 016). The api is passed in, so tests use a fake. */

/** First sync: 89 days back (banks give at least 90 without asking again). Later: 14 days. */
const FIRST_DAYS = 89;
const NEXT_DAYS = 14;
/** Transactions older than this are forgotten on the device. */
const KEEP_DAYS = 400;
const SYNC_EVERY_MS = 4 * 3600_000;

function randomState(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Starts the connection: gives the bank's page to open. */
export async function startBankConnection(
  api: BankApi,
  input: { bank: string; country: string; maxDays: number; redirectUrl: string },
): Promise<string> {
  const state = randomState();
  await bankStore.load();
  await bankStore.update((s) => ({ ...s, pending: { state, bank: input.bank } }));
  return api.start({ ...input, state });
}

export type FinishResult = 'connected' | 'refused' | 'mismatch' | 'failed';

/** Back from the bank: checks the state, opens the session and gets the data once. */
export async function finishBankConnection(
  api: BankApi,
  back: { code?: string; state?: string; error?: string },
  today: IsoDate,
): Promise<FinishResult> {
  await bankStore.load();
  const pending = bankStore.getSnapshot().value.pending;
  // A link that this device did not start is ignored (protects against forged links).
  if (!pending || back.state !== pending.state) return 'mismatch';
  await bankStore.update((s) => ({ ...s, pending: null }));
  if (back.error || !back.code) return 'refused';
  try {
    const answer = await api.finish(back.code);
    const session = typeof answer === 'object' && answer !== null ? answer : {};
    const sessionId =
      'sessionId' in session && typeof session.sessionId === 'string' ? session.sessionId : null;
    if (!sessionId) return 'failed';
    const validUntil =
      'validUntil' in session && typeof session.validUntil === 'string'
        ? session.validUntil
        : `${addDays(today, 90)}T00:00:00Z`;
    const connection: BankConnection = {
      sessionId,
      bank: pending.bank,
      validUntil,
      accounts: readSessionAccounts(session, pending.bank),
    };
    await bankStore.update((s) => ({
      ...s,
      connections: [...s.connections.filter((c) => c.bank !== pending.bank), connection],
      syncedAt: null,
    }));
    await syncBank(api, today, true);
    return 'connected';
  } catch {
    return 'failed';
  }
}

/** True when the data is old enough to fetch again (every 4 hours at most). */
export function needsSync(syncedAt: string | null, now: Date): boolean {
  return syncedAt === null || now.getTime() - new Date(syncedAt).getTime() >= SYNC_EVERY_MS;
}

/**
 * Gets balances and transactions of every linked account. One account failing does not
 * stop the others. Returns false when nothing could be fetched.
 */
export async function syncBank(api: BankApi, today: IsoDate, force = false): Promise<boolean> {
  await bankStore.load();
  const state = bankStore.getSnapshot().value;
  const accounts = state.connections.flatMap((c) => c.accounts);
  if (accounts.length === 0) return false;
  if (!force && !needsSync(state.syncedAt, new Date())) return true;

  const from = addDays(today, -(state.syncedAt ? NEXT_DAYS : FIRST_DAYS));
  const balances: Record<string, number> = {};
  const fetched: Transaction[] = [];
  let ok = 0;
  for (const account of accounts) {
    try {
      const answer = await api.data(account.uid, from);
      const data = typeof answer === 'object' && answer !== null ? answer : {};
      const balance = readBalance('balances' in data ? data.balances : null);
      if (balance !== null) balances[account.uid] = balance;
      fetched.push(
        ...readTransactions(
          'transactions' in data ? data.transactions : null,
          account.uid,
          state.rules,
        ),
      );
      ok++;
    } catch {
      // Try the next account; the person sees "could not sync" only if all fail.
    }
  }
  if (ok === 0) return false;
  const oldest = addDays(today, -KEEP_DAYS);
  await bankStore.update((s) => ({
    ...s,
    balances: { ...s.balances, ...balances },
    transactions: mergeTransactions(s.transactions, fetched).filter((t) => t.date >= oldest),
    syncedAt: new Date().toISOString(),
  }));
  return true;
}

/** Ends access at the bank and forgets the bank data on this device (rules are kept). */
export async function disconnectBank(api: BankApi): Promise<void> {
  await api.disconnect();
  await bankStore.update((s) => ({ ...EMPTY_BANK, rules: s.rules }));
}

/**
 * Moves a payment to another category. With `remember`, every payment at the same place
 * goes there from now on (except ones already moved by hand).
 */
export async function recategorize(
  id: string,
  categoryId: string,
  remember: boolean,
): Promise<void> {
  await bankStore.update((s) => {
    const target = s.transactions.find((t) => t.id === id);
    if (!target) return s;
    const keyword = merchantKey(target.description);
    const rules =
      remember && keyword.length >= 3
        ? [{ keyword, categoryId }, ...s.rules.filter((r) => r.keyword !== keyword)]
        : s.rules;
    const transactions = s.transactions.map((t) => {
      if (t.id === id) return { ...t, categoryId, categoryLocked: true };
      if (!remember || t.categoryLocked) return t;
      return { ...t, categoryId: categorize(t.description, rules) };
    });
    return { ...s, rules, transactions };
  });
}

export async function markCostsSeen(ids: readonly string[]): Promise<void> {
  await bankStore.update((s) => ({ ...s, seenCosts: [...new Set([...s.seenCosts, ...ids])] }));
}
