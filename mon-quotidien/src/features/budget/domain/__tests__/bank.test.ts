import {
  amountToCents,
  mergeTransactions,
  readBalance,
  readContinuation,
  readSessionAccounts,
  readTransactions,
} from '../bank';
import type { Transaction } from '../types';

describe('amounts from the bank (spec 016)', () => {
  it('turns text amounts into exact cents', () => {
    expect(amountToCents('123.45')).toBe(12345);
    expect(amountToCents('0.1')).toBe(10);
    expect(amountToCents('-12.30')).toBe(-1230);
    expect(amountToCents('7')).toBe(700);
    expect(amountToCents(19.99)).toBe(1999);
    expect(amountToCents('12,50')).toBeNull();
    expect(amountToCents(null)).toBeNull();
  });
});

describe('accounts and balances', () => {
  it('keeps the account id, a name and only the end of the IBAN', () => {
    const accounts = readSessionAccounts(
      {
        accounts: [
          {
            uid: 'a1',
            name: 'Compte courant',
            account_id: { iban: 'FR76 3000 6000 0112 3456 7890 189' },
          },
          { uid: 'a2', product: 'Livret A', account_id: {} },
          { name: 'no uid' },
        ],
      },
      'Fortuneo',
    );
    expect(accounts).toEqual([
      { uid: 'a1', name: 'Compte courant', ibanEnd: '0189', bank: 'Fortuneo' },
      { uid: 'a2', name: 'Livret A', ibanEnd: '', bank: 'Fortuneo' },
    ]);
  });

  it('prefers the available balance, in euros', () => {
    const answer = {
      balances: [
        { balance_type: 'CLBD', balance_amount: { amount: '410.00', currency: 'EUR' } },
        { balance_type: 'ITAV', balance_amount: { amount: '418.20', currency: 'EUR' } },
        { balance_type: 'ITAV', balance_amount: { amount: '999.00', currency: 'USD' } },
      ],
    };
    expect(readBalance(answer)).toBe(41820);
    expect(readBalance({ balances: [] })).toBeNull();
    expect(readBalance('nonsense')).toBeNull();
  });
});

describe('transactions', () => {
  const page = {
    transactions: [
      {
        transaction_id: 't1',
        transaction_amount: { amount: '42.10', currency: 'EUR' },
        credit_debit_indicator: 'DBIT',
        status: 'BOOK',
        booking_date: '2026-12-14',
        creditor: { name: 'CARREFOUR MARKET' },
        remittance_information: ['CB CARREFOUR 13/12'],
      },
      {
        entry_reference: 'e2',
        transaction_amount: { amount: '531.00', currency: 'EUR' },
        credit_debit_indicator: 'CRDT',
        status: 'BOOK',
        value_date: '2026-12-05',
        remittance_information: ['VIR CAF DES BOUCHES DU RHONE'],
      },
      {
        transaction_amount: { amount: '9.99', currency: 'EUR' },
        credit_debit_indicator: 'DBIT',
        status: 'PDNG',
        booking_date: '2026-12-15',
        remittance_information: ['NETFLIX.COM'],
      },
      { transaction_amount: { amount: '5', currency: 'USD' }, booking_date: '2026-12-15' },
      { transaction_amount: { amount: 'x', currency: 'EUR' }, booking_date: '2026-12-15' },
      'broken',
    ],
    continuation_key: 'next-page',
  };

  it('signs money out as negative, sorts it into categories, and skips what it cannot read', () => {
    const list = readTransactions(page, 'acc');
    expect(list).toHaveLength(3);
    expect(list[0]).toMatchObject({
      id: 'acc:t1',
      amount: -4210,
      date: '2026-12-14',
      description: 'CARREFOUR MARKET',
      categoryId: 'groceries',
      status: 'booked',
      source: 'bank',
    });
    expect(list[1]).toMatchObject({ amount: 53100, categoryId: 'income', date: '2026-12-05' });
    expect(list[2]).toMatchObject({ amount: -999, status: 'pending', categoryId: 'subscriptions' });
  });

  it("uses the person's own rules first", () => {
    const list = readTransactions(page, 'acc', [{ keyword: 'carrefour', categoryId: 'home' }]);
    expect(list[0]?.categoryId).toBe('home');
  });

  it('reads the next page key', () => {
    expect(readContinuation(page)).toBe('next-page');
    expect(readContinuation({ continuation_key: null })).toBeNull();
  });
});

describe('merging with what is known', () => {
  const base: Transaction = {
    id: 'a:1',
    accountId: 'a',
    date: '2026-12-10',
    description: 'LIDL',
    amount: -1500,
    status: 'booked',
    source: 'bank',
    categoryId: 'groceries',
  };

  it('keeps a category picked by hand when the bank sends the payment again', () => {
    const merged = mergeTransactions(
      [{ ...base, categoryId: 'gifts', categoryLocked: true }],
      [{ ...base, description: 'LIDL 1234' }],
    );
    expect(merged).toEqual([
      { ...base, description: 'LIDL 1234', categoryId: 'gifts', categoryLocked: true },
    ]);
  });

  it('drops a pending payment once it is booked', () => {
    const pending = { ...base, id: 'a:p', status: 'pending' as const, date: '2026-12-09' };
    expect(mergeTransactions([pending], [base]).map((t) => t.id)).toEqual(['a:1']);
  });

  it('lists the newest first', () => {
    const older = { ...base, id: 'a:0', date: '2026-12-01' };
    expect(mergeTransactions([older], [base]).map((t) => t.id)).toEqual(['a:1', 'a:0']);
  });
});

describe('less common bank data (spec 016)', () => {
  it('names an account from its product, else the bank, and skips broken ones', () => {
    expect(
      readSessionAccounts(
        {
          accounts: [
            { uid: 'a', product: 'Livret A', account_id: { iban: 'FR76 1234 5678 0189' } },
            { uid: 'b', name: '  ' },
            { name: 'no uid' },
            'nope',
          ],
        },
        'Fortuneo',
      ),
    ).toEqual([
      { uid: 'a', name: 'Livret A', ibanEnd: '0189', bank: 'Fortuneo' },
      { uid: 'b', name: 'Fortuneo', ibanEnd: '', bank: 'Fortuneo' },
    ]);
    expect(readSessionAccounts(null, 'X')).toEqual([]);
  });

  it('prefers known balance types, ignores other currencies and broken lines', () => {
    expect(
      readBalance({
        balances: [
          { balance_amount: { amount: '5.00', currency: 'EUR' }, balance_type: 'WEIRD' },
          { balance_amount: { amount: '7.00', currency: 'USD' }, balance_type: 'ITAV' },
          { balance_amount: { amount: 'x', currency: 'EUR' }, balance_type: 'ITAV' },
          { balance_amount: { amount: '3.00', currency: 'EUR' } },
          'nope',
        ],
      }),
    ).toBe(300);
    expect(readBalance({ balances: [] })).toBeNull();
    expect(readBalance('nope')).toBeNull();
  });

  it('describes a payment from the note when there is no party or wording', () => {
    const [t] = readTransactions(
      {
        transactions: [
          {
            transaction_amount: { amount: '-4.20', currency: 'EUR' },
            value_date: '2026-12-10',
            remittance_information: 'CB  BOULANGERIE',
          },
          {
            transaction_amount: { amount: '-1', currency: 'USD' },
            booking_date: '2026-12-10',
          },
          { transaction_amount: { amount: '1' } },
          'nope',
        ],
      },
      'acc',
    );
    expect(t).toMatchObject({ amount: -420, date: '2026-12-10', description: 'CB BOULANGERIE' });
    expect(readTransactions(null, 'acc')).toEqual([]);
  });
});
