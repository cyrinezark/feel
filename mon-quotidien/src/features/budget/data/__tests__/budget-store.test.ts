import { parseBudgetSettings, type BudgetSettings } from '../budget-settings';
import {
  getBudgetSnapshot,
  loadBudget,
  resetBudgetStoreForTests,
  subscribeBudget,
  updateBudget,
} from '../budget-store';

// In-memory stand-in for the phone's key-value store.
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

const settings: BudgetSettings = {
  accounts: [{ id: 'a1', name: 'Revolut', balance: 9189, asOf: '2026-12-15' }],
  fixedCosts: [{ id: 'f1', name: 'Rent', amount: 66530, dayOfMonth: 8 }],
  lastIncomeDate: '2026-12-05',
};

beforeEach(() => {
  mockSaved.clear();
  resetBudgetStoreForTests();
});

describe('budget store', () => {
  it('spec 001 AC8: what is typed in is still there after reopening the app', async () => {
    await updateBudget(() => settings);
    resetBudgetStoreForTests(); // simulates closing the app
    await loadBudget();
    expect(getBudgetSnapshot().settings).toEqual(settings);
  });

  it('starts empty the first time', async () => {
    await loadBudget();
    expect(getBudgetSnapshot().settings).toEqual({ accounts: [], fixedCosts: [] });
  });

  it('tells every screen when something changes', async () => {
    const listener = jest.fn();
    const unsubscribe = subscribeBudget(listener);
    await updateBudget((s) => ({ ...s, lastIncomeDate: '2026-12-05' }));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    await updateBudget((s) => s);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('parseBudgetSettings', () => {
  it('reads valid settings back', () => {
    expect(parseBudgetSettings(JSON.stringify(settings))).toEqual(settings);
  });

  it('drops damaged entries instead of crashing', () => {
    const json = JSON.stringify({
      accounts: [settings.accounts[0], { id: 'x', name: 'Bad', balance: 1.5, asOf: '2026-12-15' }],
      fixedCosts: [settings.fixedCosts[0], { id: 'y', name: 'Bad', amount: 100, dayOfMonth: 40 }],
      lastIncomeDate: '05-12-2026',
    });
    expect(parseBudgetSettings(json)).toEqual({
      accounts: settings.accounts,
      fixedCosts: settings.fixedCosts,
    });
  });

  it.each([null, 'not json', '[]', '"text"'])('falls back to empty settings for %p', (json) => {
    expect(parseBudgetSettings(json)).toEqual({ accounts: [], fixedCosts: [] });
  });
});
