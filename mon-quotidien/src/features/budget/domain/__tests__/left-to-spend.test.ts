import { leftToSpend, nextIncomeDate, type LeftToSpendInput } from '../left-to-spend';
import { leftToSpendHeadline, perDayHint } from '../left-to-spend-text';
import type { FixedCost } from '../types';

function cost(name: string, amount: number, dayOfMonth: number): FixedCost {
  return { id: name, name, amount, dayOfMonth };
}

const base: LeftToSpendInput = {
  today: '2026-12-15',
  balances: [],
  fixedCosts: [],
  lastIncomeDate: '2026-12-05',
};

// Spec 001, acceptance criteria 1–8 (8 is covered by the storage tests).
describe('leftToSpend', () => {
  it('AC1: adds up every account, savings included', () => {
    const result = leftToSpend({ ...base, balances: [9189, 91200, 5000] });
    expect(result.total).toBe(105389);
    expect(result.amount).toBe(105389);
  });

  it('AC2: the next CAF payment is the last one + 1 month, clamped to the month end', () => {
    expect(nextIncomeDate('2026-12-05')).toBe('2027-01-05');
    expect(nextIncomeDate('2027-01-31')).toBe('2027-02-28');
    expect(leftToSpend(base).nextIncome).toBe('2027-01-05');
  });

  describe('AC3: fixed costs between tomorrow and the day before the next CAF payment', () => {
    // Today 15-12-2026, next CAF 05-01-2027.
    const result = leftToSpend({
      ...base,
      balances: [100000],
      fixedCosts: [
        cost('Rent', 66530, 8), // 08-01: after the CAF date → not counted
        cost('Phone', 1999, 20), // 20-12 → counted
        cost('Gym', 3499, 15), // due today → already paid
        cost('Netflix', 1349, 4), // 04-01 → counted
        cost('Internet', 2999, 5), // 05-01: on the CAF date → not counted
      ],
    });

    it('subtracts each cost due in the window once', () => {
      expect(result.upcoming.map((u) => [u.cost.name, u.dueDate])).toEqual([
        ['Phone', '2026-12-20'],
        ['Netflix', '2027-01-04'],
      ]);
      expect(result.amount).toBe(100000 - 1999 - 1349);
    });
  });

  it('AC3: a cost due twice before a late CAF payment is subtracted twice', () => {
    const result = leftToSpend({
      ...base,
      today: '2026-12-01',
      lastIncomeDate: '2026-12-30', // next CAF 30-01-2027
      balances: [50000],
      fixedCosts: [cost('Phone', 1000, 10)],
    });
    expect(result.upcoming.map((u) => u.dueDate)).toEqual(['2026-12-10', '2027-01-10']);
    expect(result.amount).toBe(48000);
  });

  it('AC4: a cost due on the 31st counts on the last day of shorter months', () => {
    const result = leftToSpend({
      ...base,
      today: '2027-02-10',
      lastIncomeDate: '2027-02-05', // next CAF 05-03-2027
      balances: [10000],
      fixedCosts: [cost('Insurance', 2000, 31)],
    });
    expect(result.upcoming.map((u) => u.dueDate)).toEqual(['2027-02-28']);
  });

  it('AC5: per day = amount ÷ days until the next CAF payment, rounded down', () => {
    const result = leftToSpend({
      ...base,
      today: '2026-12-16',
      lastIncomeDate: '2026-12-05', // next CAF 05-01-2027: 20 days
      balances: [60001],
    });
    expect(result.daysLeft).toBe(20);
    expect(result.perDay).toBe(3000);
    expect(perDayHint(result)).toBe('About €30.00 a day until 05-01-2027');
  });

  it('AC5: counts at least one day when the CAF payment is due or late', () => {
    const result = leftToSpend({
      ...base,
      today: '2027-01-07',
      balances: [5000],
    });
    expect(result.daysLeft).toBe(1);
    expect(result.perDay).toBe(5000);
  });

  it('AC6: a negative amount reads "€12.00 over", with no per-day hint', () => {
    const result = leftToSpend({ ...base, balances: [-1200] });
    expect(leftToSpendHeadline(result.amount)).toBe('€12.00 over');
    expect(result.perDay).toBeNull();
    expect(perDayHint(result)).toBeNull();
  });

  it('AC6: zero and positive amounts read as plain money', () => {
    expect(leftToSpendHeadline(0)).toBe('€0.00');
    expect(leftToSpendHeadline(91889)).toBe('€918.89');
  });

  it('AC7: without a last CAF date, counts costs until the end of the month, no hint', () => {
    const result = leftToSpend({
      today: '2026-12-15',
      balances: [50000],
      fixedCosts: [cost('Phone', 1999, 20), cost('Rent', 66530, 8)],
    });
    expect(result.nextIncome).toBeNull();
    expect(result.upcoming.map((u) => u.dueDate)).toEqual(['2026-12-20']);
    expect(result.amount).toBe(50000 - 1999);
    expect(result.daysLeft).toBeNull();
    expect(perDayHint(result)).toBeNull();
  });

  it('includes a cost due on the last day of the month when there is no CAF date', () => {
    const result = leftToSpend({
      today: '2026-12-15',
      balances: [10000],
      fixedCosts: [cost('Savings', 1000, 31)],
    });
    expect(result.upcoming.map((u) => u.dueDate)).toEqual(['2026-12-31']);
  });
});
