import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import BudgetScreen from '@/app/(tabs)/budget';
import type { BudgetSettings } from '../../data/budget-settings';
import { languageStore } from '@/features/language/data/language-store';
import { resetBudgetStoreForTests, updateBudget } from '../../data/budget-store';
import { LeftToSpendCard } from '../left-to-spend-card';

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
jest.mock('expo-router', () => ({ router: { navigate: (path: string) => mockNavigate(path) } }));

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
  resetBudgetStoreForTests();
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
    expect(screen.getByText('€1,084.96')).toBeTruthy(); // section total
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
    expect(await screen.findByText('Comptes')).toBeTruthy();
    expect(screen.getByText('Prochain versement prévu le 05-01-2027')).toBeTruthy();
  });
});
