import { allStores } from '@/lib/kv-store';

import type { BankApi } from '../bank-api';
import { bankStore, EMPTY_BANK } from '../bank-store';
import {
  disconnectBank,
  finishBankConnection,
  needsSync,
  recategorize,
  startBankConnection,
  syncBank,
} from '../bank-sync';

jest.mock('@/lib/storage', () => {
  const mockData = new Map<string, string>();
  return {
    textStorage: {
      getItemAsync: async (k: string) => mockData.get(k) ?? null,
      setItemAsync: async (k: string, v: string) => void mockData.set(k, v),
      removeItemAsync: async (k: string) => void mockData.delete(k),
    },
  };
});

const page = (amount: string, id: string, who: string, date = '2026-12-14') => ({
  transaction_id: id,
  transaction_amount: { amount, currency: 'EUR' },
  credit_debit_indicator: amount.startsWith('-') ? 'DBIT' : 'CRDT',
  status: 'BOOK',
  booking_date: date,
  remittance_information: [who],
});

function fakeApi(): jest.Mocked<BankApi> {
  return {
    banks: jest.fn(async (_country: string): Promise<unknown> => null),
    start: jest.fn(async (_input: Parameters<BankApi['start']>[0]) => 'https://bank.example/login'),
    finish: jest.fn(async (_code: string): Promise<unknown> => ({
      sessionId: 's1',
      validUntil: '2027-06-14T00:00:00Z',
      accounts: [{ uid: 'acc1', name: 'Compte', account_id: { iban: 'FR7612345678901234' } }],
    })),
    data: jest.fn(async (_uid: string, _from: string): Promise<unknown> => ({
      balances: {
        balances: [{ balance_type: 'ITAV', balance_amount: { amount: '418.20', currency: 'EUR' } }],
      },
      transactions: {
        transactions: [page('-42.10', 't1', 'CB CARREFOUR'), page('531', 't2', 'VIR CAF')],
      },
    })),
    disconnect: jest.fn(async (): Promise<void> => undefined),
  };
}

const today = '2026-12-16';
const start = {
  bank: 'Fortuneo',
  country: 'FR',
  maxDays: 180,
  redirectUrl: 'https://x/feel/budget',
};

beforeEach(async () => {
  bankStore.resetForTests();
  await bankStore.load();
  await bankStore.update(() => EMPTY_BANK);
});

describe('connecting a bank (spec 016)', () => {
  it('opens the bank page and remembers a random state', async () => {
    const api = fakeApi();
    expect(await startBankConnection(api, start)).toBe('https://bank.example/login');
    const pending = bankStore.getSnapshot().value.pending;
    expect(pending?.bank).toBe('Fortuneo');
    expect(pending?.state).toMatch(/^[0-9a-f]{32}$/);
    expect(api.start).toHaveBeenCalledWith({ ...start, state: pending?.state });
  });

  it('finishes, keeps the accounts and gets balances and transactions at once', async () => {
    const api = fakeApi();
    await startBankConnection(api, start);
    const state = bankStore.getSnapshot().value.pending?.state;
    expect(await finishBankConnection(api, { code: 'c', state }, today)).toBe('connected');
    const saved = bankStore.getSnapshot().value;
    expect(saved.pending).toBeNull();
    expect(saved.connections).toEqual([
      {
        sessionId: 's1',
        bank: 'Fortuneo',
        validUntil: '2027-06-14T00:00:00Z',
        accounts: [{ uid: 'acc1', name: 'Compte', ibanEnd: '1234', bank: 'Fortuneo' }],
      },
    ]);
    expect(saved.balances).toEqual({ acc1: 41820 });
    expect(saved.transactions.map((t) => [t.amount, t.categoryId])).toEqual([
      [-4210, 'groceries'],
      [53100, 'income'],
    ]);
    expect(api.data).toHaveBeenCalledWith('acc1', '2026-09-18');
  });

  it('ignores a return that this device did not start', async () => {
    const api = fakeApi();
    await startBankConnection(api, start);
    expect(await finishBankConnection(api, { code: 'c', state: 'forged' }, today)).toBe('mismatch');
    expect(api.finish).not.toHaveBeenCalled();
  });

  it('says so when the person said no at the bank', async () => {
    const api = fakeApi();
    await startBankConnection(api, start);
    const state = bankStore.getSnapshot().value.pending?.state;
    expect(await finishBankConnection(api, { error: 'access_denied', state }, today)).toBe(
      'refused',
    );
  });

  it('reports a failure without crashing', async () => {
    const api = fakeApi();
    api.finish.mockRejectedValueOnce(new Error('down'));
    await startBankConnection(api, start);
    const state = bankStore.getSnapshot().value.pending?.state;
    expect(await finishBankConnection(api, { code: 'c', state }, today)).toBe('failed');
  });
});

describe('syncing', () => {
  async function connected() {
    const api = fakeApi();
    await startBankConnection(api, start);
    const state = bankStore.getSnapshot().value.pending?.state;
    await finishBankConnection(api, { code: 'c', state }, today);
    return api;
  }

  it('waits 4 hours between syncs unless asked', async () => {
    expect(needsSync(null, new Date())).toBe(true);
    expect(needsSync('2026-12-16T08:00:00Z', new Date('2026-12-16T11:59:00Z'))).toBe(false);
    expect(needsSync('2026-12-16T08:00:00Z', new Date('2026-12-16T12:00:00Z'))).toBe(true);
    const api = await connected();
    api.data.mockClear();
    expect(await syncBank(api, today)).toBe(true);
    expect(api.data).not.toHaveBeenCalled();
  });

  it('later syncs look 14 days back and do not double payments', async () => {
    const api = await connected();
    api.data.mockClear();
    await syncBank(api, today, true);
    expect(api.data).toHaveBeenCalledWith('acc1', '2026-12-02');
    expect(bankStore.getSnapshot().value.transactions).toHaveLength(2);
  });

  it('keeps what it had when the bank cannot be reached', async () => {
    const api = await connected();
    api.data.mockRejectedValue(new Error('down'));
    expect(await syncBank(api, today, true)).toBe(false);
    expect(bankStore.getSnapshot().value.transactions).toHaveLength(2);
  });

  it('does nothing without a linked bank', async () => {
    expect(await syncBank(fakeApi(), today)).toBe(false);
  });

  it('moves a payment, and with "always" every payment at that place', async () => {
    const api = await connected();
    await recategorize('acc1:t1', 'home', true);
    const s = bankStore.getSnapshot().value;
    expect(s.transactions.find((t) => t.id === 'acc1:t1')).toMatchObject({
      categoryId: 'home',
      categoryLocked: true,
    });
    expect(s.rules[0]).toEqual({ keyword: 'carrefour', categoryId: 'home' });
    // The next sync sorts new Carrefour payments with the rule.
    api.data.mockResolvedValueOnce({
      transactions: { transactions: [page('-9', 't3', 'CB CARREFOUR')] },
    });
    await syncBank(api, today, true);
    expect(
      bankStore.getSnapshot().value.transactions.find((t) => t.id === 'acc1:t3')?.categoryId,
    ).toBe('home');
  });

  it('disconnecting forgets the bank data but keeps the rules', async () => {
    const api = await connected();
    await recategorize('acc1:t1', 'home', true);
    await disconnectBank(api);
    const s = bankStore.getSnapshot().value;
    expect(api.disconnect).toHaveBeenCalled();
    expect(s.connections).toEqual([]);
    expect(s.transactions).toEqual([]);
    expect(s.rules).toHaveLength(1);
  });

  it('is never sent to the account', () => {
    expect(allStores().map((s) => s.key)).not.toContain('budget.bank.v1');
  });
});
