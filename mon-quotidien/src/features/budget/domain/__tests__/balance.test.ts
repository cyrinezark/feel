import { accountBalance } from '../balance';
import { tx } from './fixtures';

const anchor = { accountId: 'revolut', amount: 19415, asOf: '2026-12-15' };

describe('accountBalance', () => {
  it('subtracts pending transactions from the statement balance (real case: €194.15 → €91.89)', () => {
    const pending = [-2677, -5000, -2150, -200, -199].map((amount) =>
      tx({ amount, status: 'pending', date: '2026-12-14' }),
    );
    expect(accountBalance('revolut', anchor, pending)).toBe(9189);
  });

  it('ignores transactions already in the balance', () => {
    expect(accountBalance('revolut', anchor, [tx({ amount: -800, date: '2026-12-15' })])).toBe(
      19415,
    );
  });

  it('adds transactions dated after the balance', () => {
    expect(accountBalance('revolut', anchor, [tx({ amount: -450, date: '2026-12-16' })])).toBe(
      18965,
    );
  });

  it('ignores transactions from another account', () => {
    expect(
      accountBalance('revolut', anchor, [tx({ amount: -450, date: '2026-12-16', accountId: 'x' })]),
    ).toBe(19415);
  });

  it('starts from 0 when no balance is known', () => {
    expect(
      accountBalance('fortuneo', undefined, [tx({ amount: 91200, accountId: 'fortuneo' })]),
    ).toBe(91200);
  });
});
