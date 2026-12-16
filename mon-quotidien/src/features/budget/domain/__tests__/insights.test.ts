import { categorize } from '../categorize';
import {
  changeFromLastMonth,
  detectFixedCosts,
  detectLastIncome,
  findUnusual,
  merchantKey,
  monthSpending,
  unusualKey,
} from '../insights';
import type { Transaction } from '../types';

let n = 0;
/** An anonymised bank line: date, euros (negative = out), description. */
const t = (
  date: string,
  euros: number,
  description: string,
  extra: Partial<Transaction> = {},
): Transaction => ({
  id: `t${++n}`,
  accountId: 'a',
  date,
  description,
  amount: Math.round(euros * 100),
  status: 'booked',
  source: 'bank',
  categoryId: categorize(description),
  ...extra,
});

const today = '2026-12-16';

/** Three months like a real account: rent, phone, gym, CAF, groceries several times a month. */
const history: Transaction[] = [
  t('2026-10-01', -450, 'PRLV NEW HOME IMMO LOYER 10/26'),
  t('2026-11-02', -450, 'PRLV NEW HOME IMMO LOYER 11/26'),
  t('2026-12-01', -450, 'PRLV NEW HOME IMMO LOYER 12/26'),
  t('2026-10-12', -19.99, 'PRLV FREE MOBILE REF 8812'),
  t('2026-11-12', -19.99, 'PRLV FREE MOBILE REF 9021'),
  t('2026-12-12', -21.99, 'PRLV FREE MOBILE REF 9930'),
  t('2026-10-20', -29.99, 'BASIC FIT 10/26'),
  t('2026-11-21', -29.99, 'BASIC FIT 11/26'),
  t('2026-10-05', 531, 'VIR CAF DES BOUCHES DU RHONE'),
  t('2026-11-05', 531, 'VIR CAF DES BOUCHES DU RHONE'),
  t('2026-12-05', 531, 'VIR CAF DES BOUCHES DU RHONE'),
  t('2026-11-03', -32.4, 'CB CARREFOUR 02/11'),
  t('2026-11-09', -41.1, 'CB CARREFOUR 08/11'),
  t('2026-11-14', -12.5, 'CB MIE CALINE 13/11'),
  t('2026-12-03', -38.2, 'CB CARREFOUR 02/12'),
  t('2026-12-09', -44.6, 'CB CARREFOUR 08/12'),
  t('2026-12-14', -12.5, 'CB MIE CALINE 13/12'),
  t('2026-12-10', -100, 'TO POCKET SAVINGS'),
];

describe('merchant names (spec 016)', () => {
  it('keeps what stays the same each month', () => {
    expect(merchantKey('PRLV FREE MOBILE REF 8812')).toBe('free mobile');
    expect(merchantKey('CB CARREFOUR 02/12')).toBe('carrefour');
    expect(merchantKey('PRLV SEPA NEW HOME IMMO LOYER 10/26')).toBe('new home immo');
  });
});

describe('monthly costs, found without typing', () => {
  const costs = detectFixedCosts(history, today);

  it('finds rent, phone and gym with their usual amount and day', () => {
    expect(costs).toEqual([
      { id: 'auto:new home immo', name: 'New Home Immo', amount: 45000, dayOfMonth: 1 },
      { id: 'auto:free mobile', name: 'Free Mobile', amount: 1999, dayOfMonth: 12 },
      { id: 'auto:basic fit', name: 'Basic Fit', amount: 2999, dayOfMonth: 21 },
    ]);
  });

  it('does not take groceries (several times a month) or savings for a monthly cost', () => {
    expect(costs.some((c) => c.name.includes('Carrefour'))).toBe(false);
    expect(costs.some((c) => c.name.toLowerCase().includes('pocket'))).toBe(false);
  });

  it('needs at least two months', () => {
    expect(detectFixedCosts([t('2026-12-02', -9.99, 'SPOTIFY')], today)).toEqual([]);
  });

  it('ignores a payment whose amount changes a lot', () => {
    const shop = [t('2026-10-04', -20, 'DECATHLON'), t('2026-11-04', -90, 'DECATHLON')];
    expect(detectFixedCosts(shop, today)).toEqual([]);
  });
});

describe('income date', () => {
  it('takes the last CAF payment', () => {
    expect(detectLastIncome(history)).toBe('2026-12-05');
  });

  it('otherwise takes a regular payment over €100 from the same payer', () => {
    const salary = [t('2026-10-28', 1200, 'VIR ACME SARL'), t('2026-11-28', 1200, 'VIR ACME SARL')];
    expect(detectLastIncome(salary)).toBe('2026-11-28');
  });

  it('is null when nothing looks like income', () => {
    expect(detectLastIncome([t('2026-12-01', 20, 'PAYMENT FROM SAM')])).toBeNull();
  });
});

describe('spending this month', () => {
  const costs = detectFixedCosts(history, today);
  const spending = monthSpending(history, today, costs);

  it('counts day-to-day spending only: no rent, bills, gym or savings', () => {
    expect(spending.spent).toBe(3820 + 4460 + 1250);
    expect(spending.days).toHaveLength(16);
    expect(spending.days[2]).toBe(3820);
    expect(spending.days[13]).toBe(1250);
  });

  it('compares with last month at the same date', () => {
    expect(spending.lastMonthSoFar).toBe(3240 + 4110 + 1250);
    expect(changeFromLastMonth(spending)).toBe(11);
    expect(changeFromLastMonth({ ...spending, lastMonthSoFar: 0 })).toBeNull();
  });

  it('splits it by category, biggest first', () => {
    expect(spending.byCategory).toEqual([
      { categoryId: 'groceries', amount: 8280 },
      { categoryId: 'food-out', amount: 1250 },
    ]);
  });
});

describe('worth a look', () => {
  const costs = detectFixedCosts(history, today);

  it('spots the same payment twice on one day', () => {
    const twice = [
      ...history,
      t('2026-12-15', -8.5, 'CB UBER 15/12'),
      t('2026-12-15', -8.5, 'CB UBER 15/12'),
    ];
    const found = findUnusual(
      twice,
      today,
      costs,
      costs.map((c) => c.id),
    );
    expect(found.filter((u) => u.kind === 'twice')).toHaveLength(1);
  });

  it('spots a payment much bigger than usual at a place', () => {
    const big = [
      ...history,
      t('2026-10-15', -36.75, 'CB CARREFOUR 14/10'),
      t('2026-12-15', -120, 'CB CARREFOUR 15/12'),
    ];
    const found = findUnusual(
      big,
      today,
      costs,
      costs.map((c) => c.id),
    );
    expect(found).toContainEqual(expect.objectContaining({ kind: 'big', usual: 3675 }));
  });

  it('tells about a monthly cost once, until it is seen', () => {
    expect(findUnusual(history, today, costs).filter((u) => u.kind === 'new')).toHaveLength(3);
    expect(
      findUnusual(
        history,
        today,
        costs,
        costs.map((c) => c.id),
      ),
    ).toEqual([]);
  });

  it('hides what the person already looked at', () => {
    const twice = [
      ...history,
      t('2026-12-15', -8.5, 'CB UBER 15/12'),
      t('2026-12-15', -8.5, 'CB UBER 15/12'),
    ];
    const first = findUnusual(
      twice,
      today,
      costs,
      costs.map((c) => c.id),
    );
    const keys = first.map(unusualKey);
    expect(keys[0]).toMatch(/^twice:/);
    expect(findUnusual(twice, today, costs, [...costs.map((c) => c.id), ...keys])).toEqual([]);
  });

  it('counts recent payments it could not sort', () => {
    const odd = [...history, t('2026-12-15', -14, 'XYZ SARL 4411')];
    expect(
      findUnusual(
        odd,
        today,
        costs,
        costs.map((c) => c.id),
      ),
    ).toContainEqual({ kind: 'toSort', count: 1 });
  });
});
