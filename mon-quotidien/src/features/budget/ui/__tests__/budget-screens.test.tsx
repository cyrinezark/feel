import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import BudgetScreen from '@/app/(tabs)/budget';
import type { BudgetSettings } from '../../data/budget-settings';
import { languageStore } from '@/features/language/data/language-store';
import { resetBudgetStoreForTests, updateBudget } from '../../data/budget-store';
import { goalStore } from '../../data/goal-store';
import { healthStore, profileStore } from '@/features/profile/data/profile-store';
import { LeftToSpendCard } from '../left-to-spend-card';
import { bankStore, EMPTY_BANK, type BankState } from '../../data/bank-store';
import type { Transaction } from '../../domain';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const mockSaved = new Map<string, string>();
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemAsync: async (key: string) => mockSaved.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      mockSaved.set(key, value);
    },
  },
}));

const mockNavigate = jest.fn();
const mockSetParams = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  router: {
    navigate: (path: string) => mockNavigate(path),
    setParams: (p: unknown) => mockSetParams(p),
  },
  useLocalSearchParams: () => mockParams,
}));

const mockInvoke = jest.fn();
jest.mock('@/features/account/data/supabase', () => ({
  accountsConfigured: true,
  supabase: () => ({ functions: { invoke: (name: string, o: unknown) => mockInvoke(name, o) } }),
}));
jest.mock('@/features/account/ui/use-account', () => ({
  useAccount: () => ({ email: 'someone@example.com', ready: true, recovering: false }),
}));

/** Saves settings as if typed in during an earlier session. */
async function savedBefore(settings: BudgetSettings) {
  await updateBudget(() => settings);
  resetBudgetStoreForTests();
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  languageStore.resetForTests();
  mockNavigate.mockClear();
  mockSetParams.mockClear();
  mockInvoke.mockReset();
  mockInvoke.mockResolvedValue({ data: { banks: [] }, error: null });
  mockParams = {};
  resetBudgetStoreForTests();
  bankStore.resetForTests();
  for (const st of [goalStore, profileStore, healthStore]) st.resetForTests();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('Left to spend (Money part of Today)', () => {
  it('invites to set up the budget when there are no accounts', async () => {
    await render(<LeftToSpendCard />);
    expect(await screen.findByText('Set up budget')).toBeTruthy();
    await fireEvent.press(screen.getByText('Set up budget'));
    expect(mockNavigate).toHaveBeenCalledWith('/budget');
  });

  it('shows the big number and the per-day hint', async () => {
    await savedBefore({
      accounts: [{ id: 'a', name: 'Revolut', balance: 60001, asOf: '2026-12-16' }],
      fixedCosts: [],
      lastIncomeDate: '2026-12-05',
    });
    await render(<LeftToSpendCard />);
    expect(await screen.findByText('€600.01')).toBeTruthy();
    expect(screen.getByText('About €30.00 a day until 05-01-2027')).toBeTruthy();
  });

  it('says "over" without a hint when the amount is negative', async () => {
    await savedBefore({
      accounts: [{ id: 'a', name: 'Revolut', balance: -1200, asOf: '2026-12-16' }],
      fixedCosts: [],
      lastIncomeDate: '2026-12-05',
    });
    await render(<LeftToSpendCard />);
    expect(await screen.findByText('€12.00 over')).toBeTruthy();
    expect(screen.queryByText(/a day until/)).toBeNull();
  });
});

describe('Budget', () => {
  it('adds an account, saves its balance when leaving the field, and can undo a removal', async () => {
    await render(<BudgetScreen />);
    await fireEvent.press(await screen.findByText('+ Add account'));

    const name = screen.getByLabelText('Name');
    await fireEvent.changeText(name, 'Revolut');
    await fireEvent(name, 'blur');
    const balance = screen.getByLabelText('Balance (€)');
    await fireEvent.changeText(balance, '1,084.96');
    await fireEvent(balance, 'blur');

    expect(screen.getByDisplayValue('1084.96')).toBeTruthy();
    expect(screen.getAllByText('€1,084.96').length).toBeGreaterThan(0); // section total
    expect(JSON.parse(mockSaved.get('budget.settings.v1') ?? '{}').accounts[0]).toMatchObject({
      name: 'Revolut',
      balance: 108496,
    });

    await fireEvent.press(screen.getByLabelText('Remove Revolut'));
    expect(screen.queryByDisplayValue('Revolut')).toBeNull();
    await fireEvent.press(screen.getByText('Undo'));
    expect(screen.getByDisplayValue('Revolut')).toBeTruthy();
  });

  it('ignores an invalid amount and keeps the saved one', async () => {
    await render(<BudgetScreen />);
    await fireEvent.press(await screen.findByText('+ Add fixed cost'));
    const amount = screen.getByLabelText('Amount (€)');
    await fireEvent.changeText(amount, 'abc');
    await fireEvent(amount, 'blur');
    expect(screen.getByDisplayValue('0.00')).toBeTruthy();
  });

  it('picks the last payment on a calendar and shows the next expected one', async () => {
    await render(<BudgetScreen />);
    await fireEvent.press(await screen.findByLabelText('Last payment: Pick a date'));
    await fireEvent.press(screen.getByLabelText('05-12-2026'));
    expect(screen.getByLabelText('Last payment: 05-12-2026')).toBeTruthy();
    expect(screen.getByText('Next one expected on 05-01-2027')).toBeTruthy();
    // Days after today cannot be picked.
    await fireEvent.press(screen.getByLabelText('Last payment: 05-12-2026'));
    expect(screen.getByLabelText('20-12-2026')).toBeDisabled();
  });
});

describe('French', () => {
  it('shows Today and Budget in French when chosen', async () => {
    mockSaved.set('settings.language.v1', '"fr"');
    await savedBefore({
      accounts: [{ id: 'a1', name: 'Revolut', balance: 50000, asOf: '2026-12-16' }],
      fixedCosts: [],
      lastIncomeDate: '2026-12-05',
    });
    await render(<LeftToSpendCard />);
    expect(await screen.findByText('Reste à dépenser')).toBeTruthy();
    expect(screen.getByText(/^Environ .* par jour jusqu’au 05-01-2027$/)).toBeTruthy();

    await render(<BudgetScreen />);
    expect(await screen.findByText('Connecte ta banque')).toBeTruthy();
    expect(screen.getByText('Comptes')).toBeTruthy();
    expect(screen.getByText('Prochain versement prévu le 05-01-2027')).toBeTruthy();
  });
});

let n = 0;
const pay = (
  date: string,
  euros: number,
  description: string,
  categoryId: string,
): Transaction => ({
  id: `acc1:${++n}`,
  accountId: 'acc1',
  date,
  description,
  amount: Math.round(euros * 100),
  status: 'booked',
  source: 'bank',
  categoryId,
});

/** A linked bank as saved by an earlier sync. */
async function linkedBefore(extra: Partial<BankState> = {}) {
  const state: BankState = {
    ...EMPTY_BANK,
    connections: [
      {
        sessionId: 's1',
        bank: 'Fortuneo',
        validUntil: '2027-06-14T00:00:00Z',
        accounts: [{ uid: 'acc1', name: 'Compte courant', ibanEnd: '0189', bank: 'Fortuneo' }],
      },
    ],
    balances: { acc1: 90000 },
    syncedAt: new Date(2026, 11, 16, 8, 2).toISOString(),
    transactions: [
      pay('2026-12-14', -12.5, 'MIE CALINE', 'food-out'),
      pay('2026-12-09', -44.6, 'CARREFOUR', 'groceries'),
      pay('2026-12-05', 531, 'VIR CAF', 'income'),
      pay('2026-12-03', -38.2, 'CARREFOUR', 'groceries'),
      pay('2026-11-20', -29.99, 'BASIC FIT', 'gym'),
      pay('2026-11-12', -19.99, 'FREE MOBILE', 'bills'),
      pay('2026-11-09', -41.1, 'CARREFOUR', 'groceries'),
      pay('2026-11-05', 531, 'VIR CAF', 'income'),
      pay('2026-10-20', -29.99, 'BASIC FIT', 'gym'),
      pay('2026-10-12', -19.99, 'FREE MOBILE', 'bills'),
    ],
    ...extra,
  };
  mockSaved.set('budget.bank.v1', JSON.stringify(state));
}

describe('Money with a bank linked (spec 016)', () => {
  it('fills everything in by itself: left to spend, income date, monthly costs', async () => {
    await linkedBefore();
    await render(<BudgetScreen />);
    expect(await screen.findByText('Banks synced at 08:02')).toBeTruthy();
    // Light by default (spec 033): the spending chart is one tap away.
    expect(screen.queryByText('€95.30')).toBeNull();
    await fireEvent.press(screen.getByText('Show details'));
    // €900 minus the gym on 20-12 (the phone, on the 12th, already left this month).
    expect(
      screen.getByText('Next income worked out from your last one (05-12-2026).'),
    ).toBeTruthy();
    expect(screen.getByText('Still to pay before 05-01')).toBeTruthy();
    expect(screen.getByText('€870.01')).toBeTruthy();
    expect(
      screen.getByText('Spent in December so far · day-to-day, without rent and bills'),
    ).toBeTruthy();
    expect(screen.getByText('€95.30')).toBeTruthy();
    expect(screen.queryByText('Typed by hand')).toBeNull();
    // Recent syncs are not repeated.
    expect(mockInvoke).not.toHaveBeenCalledWith(
      'bank',
      expect.objectContaining({ body: expect.objectContaining({ action: 'data' }) }),
    );
  });

  it('opens a category and moves a payment, remembering the place', async () => {
    await linkedBefore();
    await render(<BudgetScreen />);
    await fireEvent.press(await screen.findByText('Show details'));
    await fireEvent.press(await screen.findByLabelText('Eating out: €12.50'));
    await fireEvent.press(screen.getByLabelText('MIE CALINE, 14-12-2026, €12.50'));
    await fireEvent.press(screen.getByRole('radio', { name: 'Groceries' }));
    const saved = JSON.parse(mockSaved.get('budget.bank.v1') ?? '{}');
    expect(saved.rules[0]).toEqual({ keyword: 'mie caline', categoryId: 'groceries' });
    expect(await screen.findByLabelText('Groceries: €95.30')).toBeTruthy();
  });

  it('shows the monthly costs it found together, once', async () => {
    await linkedBefore();
    await render(<BudgetScreen />);
    await fireEvent.press(await screen.findByText('Show details'));
    expect(await screen.findByText('2 monthly costs found')).toBeTruthy();
    expect(screen.getByText('Basic Fit · €29.99 · around day 20')).toBeTruthy();
    await fireEvent.press(screen.getByText('Got it'));
    expect(screen.queryByText('2 monthly costs found')).toBeNull();
  });

  it('asks to renew a while before access ends', async () => {
    await linkedBefore({
      connections: [
        { sessionId: 's1', bank: 'Fortuneo', validUntil: '2026-12-20T00:00:00Z', accounts: [] },
      ],
    });
    await render(<BudgetScreen />);
    expect(
      await screen.findByText('Access ends on 20-12-2026: connect again to keep it automatic.'),
    ).toBeTruthy();
  });
});

describe('Savings goal (spec 033)', () => {
  it('fills a goal from a savings account by itself', async () => {
    await linkedBefore();
    await render(<BudgetScreen />);
    await fireEvent.press(await screen.findByText('+ Saving for something?'));
    await fireEvent.changeText(screen.getByLabelText('For what'), 'Trip');
    await fireEvent.changeText(screen.getByLabelText('Target (€)'), '1000');
    await fireEvent.press(screen.getByRole('radio', { name: 'Compte courant' }));
    await fireEvent.press(screen.getByText('Save goal'));
    expect(await screen.findByText('Saving for Trip')).toBeTruthy();
    // €900 in the account counts towards the €1,000.
    expect(screen.getByText('€900.00 of €1,000.00')).toBeTruthy();
    expect(JSON.parse(mockSaved.get('budget.goal.v1') ?? 'null')).toMatchObject({
      name: 'Trip',
      target: 100000,
    });
  });

  it('works by hand without a bank', async () => {
    await render(<BudgetScreen />);
    await fireEvent.press(await screen.findByText('+ Saving for something?'));
    await fireEvent.changeText(screen.getByLabelText('For what'), 'Car');
    await fireEvent.changeText(screen.getByLabelText('Target (€)'), '1000');
    await fireEvent.changeText(screen.getByLabelText('Saved so far (€)'), '250');
    await fireEvent.press(screen.getByText('Save goal'));
    expect(await screen.findByText('€250.00 of €1,000.00')).toBeTruthy();
    expect(screen.getByText('25%')).toBeTruthy();
  });
});

describe('Connecting a bank', () => {
  it('lists banks of the chosen country and filters them', async () => {
    mockInvoke.mockResolvedValue({
      data: {
        banks: [
          { name: 'Fortuneo', maxDays: 180 },
          { name: 'Revolut', maxDays: 90 },
        ],
      },
      error: null,
    });
    await render(<BudgetScreen />);
    expect(await screen.findByLabelText('Fortuneo')).toBeTruthy();
    expect(mockInvoke).toHaveBeenCalledWith('bank', { body: { action: 'banks', country: 'FR' } });
    await fireEvent.changeText(screen.getByLabelText('Search your bank'), 'rev');
    expect(screen.queryByLabelText('Fortuneo')).toBeNull();
    expect(screen.getByLabelText('Revolut')).toBeTruthy();
    await fireEvent.press(screen.getByText('Belgium'));
    expect(mockInvoke).toHaveBeenCalledWith('bank', { body: { action: 'banks', country: 'BE' } });
  });

  it('ignores a return from the bank that was not started here', async () => {
    mockParams = { code: 'abc', state: 'forged' };
    await render(<BudgetScreen />);
    expect(
      await screen.findByText('This link was not started here, so it was ignored.'),
    ).toBeTruthy();
    expect(mockSetParams).toHaveBeenCalledWith({
      code: undefined,
      state: undefined,
      error: undefined,
    });
    expect(mockInvoke).not.toHaveBeenCalledWith(
      'bank',
      expect.objectContaining({ body: expect.objectContaining({ action: 'finish' }) }),
    );
  });

  it('finishes a connection this device started', async () => {
    mockSaved.set(
      'budget.bank.v1',
      JSON.stringify({ ...EMPTY_BANK, pending: { state: 'good', bank: 'Fortuneo' } }),
    );
    mockInvoke.mockImplementation(async (_name: string, o: { body: { action: string } }) => {
      if (o.body.action === 'finish') {
        return {
          data: {
            sessionId: 's9',
            validUntil: '2027-06-14T00:00:00Z',
            accounts: [{ uid: 'u1', name: 'Courant' }],
          },
          error: null,
        };
      }
      if (o.body.action === 'data') {
        return {
          data: {
            balances: {
              balances: [
                { balance_type: 'ITAV', balance_amount: { amount: '250.00', currency: 'EUR' } },
              ],
            },
            transactions: { transactions: [] },
          },
          error: null,
        };
      }
      return { data: { banks: [] }, error: null };
    });
    mockParams = { code: 'abc', state: 'good' };
    await render(<BudgetScreen />);
    expect(await screen.findByText('Bank connected. Your numbers are up to date.')).toBeTruthy();
    expect(await screen.findByText(/Courant/)).toBeTruthy();
    expect(screen.getAllByText('€250.00').length).toBeGreaterThan(0);
  });
});
