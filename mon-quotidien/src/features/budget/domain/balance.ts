import { sumCents, type Cents } from '@/lib/money';
import type { BalanceAnchor, Transaction } from './types';

/**
 * Available balance of an account = last known balance
 *   + pending transactions (not yet in the bank's balance)
 *   + transactions dated after the balance date.
 *
 * This is the same figure as "available" in the bank's own app.
 */
export function accountBalance(
  accountId: string,
  anchor: BalanceAnchor | undefined,
  transactions: readonly Transaction[],
): Cents {
  const base = anchor?.amount ?? 0;
  const asOf = anchor?.asOf ?? '';
  const notInAnchor = transactions.filter(
    (t) => t.accountId === accountId && (t.status === 'pending' || t.date > asOf),
  );
  return base + sumCents(notInAnchor.map((t) => t.amount));
}
