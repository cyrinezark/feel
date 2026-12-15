import { summarizeMonth } from '../month-summary';
import { tx } from './fixtures';

describe('summarizeMonth', () => {
  const transactions = [
    tx({ amount: 54675, categoryId: 'income', date: '2026-12-04' }),
    tx({ amount: -66530, categoryId: 'rent', date: '2026-12-08' }),
    tx({ amount: -1782, categoryId: 'groceries', date: '2026-12-05' }),
    tx({ amount: 80000, categoryId: 'internal', date: '2026-12-08' }),
    // Savings: out of the current account, into the pocket → net 0.
    tx({ amount: -5000, categoryId: 'savings', date: '2026-12-08' }),
    tx({ amount: 5000, categoryId: 'savings', accountId: 'enplus', date: '2026-12-08' }),
    tx({ amount: -1000, categoryId: 'groceries', date: '2027-01-02' }),
    tx({ amount: -500, categoryId: 'groceries', date: '2026-11-30' }),
  ];

  const summary = summarizeMonth(transactions, '2026-12', 20000);

  it('works out start and end of month money from the current total', () => {
    // End of December = current total minus what happened in January.
    expect(summary.end).toBe(21000);
    expect(summary.start).toBe(21000 - (54675 - 66530 - 1782 + 80000));
  });

  it('keeps internal transfers and savings out of the month result', () => {
    expect(summary.byKind.transfer).toBe(80000);
    expect(summary.net).toBe(54675 - 66530 - 1782);
    expect(summary.byCategory.savings).toBe(0);
  });

  it('checks that end = start + net + transfers', () => {
    expect(summary.end).toBe(summary.start + summary.net + summary.byKind.transfer);
  });

  it('treats an unknown category as variable spending', () => {
    const s = summarizeMonth([tx({ amount: -300, categoryId: 'unknown' })], '2026-12', 0);
    expect(s.byKind.variable).toBe(-300);
  });
});
