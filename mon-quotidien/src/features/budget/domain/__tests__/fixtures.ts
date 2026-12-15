import type { Transaction } from '../types';

let counter = 0;

/** Builds a test transaction; give only the fields the test cares about. */
export function tx(partial: Partial<Transaction> & Pick<Transaction, 'amount'>): Transaction {
  counter += 1;
  return {
    id: `t${counter}`,
    accountId: 'revolut',
    date: '2026-12-10',
    description: 'Test',
    status: 'booked',
    source: 'bank',
    categoryId: 'groceries',
    ...partial,
  };
}
