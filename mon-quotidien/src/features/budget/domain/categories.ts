import type { Category, CategoryRule } from './types';

export const UNCATEGORIZED_ID = 'uncategorized';

export const DEFAULT_CATEGORIES: readonly Category[] = [
  { id: 'income', name: 'Income', kind: 'income' },
  { id: 'friends', name: 'Friends & paybacks', kind: 'friends' },
  { id: 'rent', name: 'Rent', kind: 'fixed' },
  { id: 'bills', name: 'Bills (internet, phone)', kind: 'fixed' },
  { id: 'subscriptions', name: 'Subscriptions', kind: 'fixed' },
  { id: 'gym', name: 'Gym', kind: 'fixed' },
  { id: 'groceries', name: 'Groceries', kind: 'variable' },
  { id: 'food-out', name: 'Eating out', kind: 'variable' },
  { id: 'transport', name: 'Transport', kind: 'variable' },
  { id: 'shopping', name: 'Shopping & me', kind: 'variable' },
  { id: 'gifts', name: 'Gifts', kind: 'variable' },
  { id: 'health', name: 'Health', kind: 'variable' },
  { id: 'home', name: 'Home', kind: 'variable' },
  { id: 'travel', name: 'Travel', kind: 'variable' },
  { id: 'other', name: 'Other', kind: 'variable' },
  { id: UNCATEGORIZED_ID, name: 'To sort', kind: 'variable' },
  { id: 'savings', name: 'Savings', kind: 'transfer' },
  { id: 'internal', name: 'Transfer between my accounts', kind: 'transfer' },
];

/**
 * Default rules, tried in order. The user's own rules always come first.
 * Keywords match whole words only (see `containsWord`). They stay in the language
 * of the bank statements, which is often French ("virement de", "loyer").
 */
export const DEFAULT_RULES: readonly CategoryRule[] = [
  ...rules('savings', ['to pocket', 'pocket withdrawal']),
  ...rules('internal', ['zarkouna', 'revolut']),
  ...rules('income', ['caf', 'salaire', 'paie']),
  ...rules('rent', ['new home immo', 'loyer']),
  ...rules('bills', ['free telecom', 'free mobile', 'edf', 'engie']),
  ...rules('subscriptions', ['netflix', 'youtube', 'spotify', 'claude', 'anthropic', 'apple']),
  ...rules('gym', ['basic fit', 'fitness']),
  ...rules('groceries', [
    'carrefour',
    'lidl',
    'franprix',
    'magasin u',
    'little store',
    'auchan',
    'monoprix',
    'intermarché',
    'intermarche',
    'leclerc',
    'aldi',
    'picard',
  ]),
  ...rules('food-out', ['mie câline', 'mie caline', 'master poulet', 'bistro', 'mcdo', 'kfc']),
  ...rules('transport', ['métropole', 'metropole', 'rtm', 'sncf', 'uber', 'bolt']),
  ...rules('shopping', ['temu', 'amazon', 'decathlon', 'shein', 'zara', 'action']),
  ...rules('health', ['cabinet', 'pharmacie', 'docteur']),
  // Transfers from/to people: last, after the known cases (CAF…).
  ...rules('friends', ['payment from', 'virement de']),
];

function rules(categoryId: string, keywords: readonly string[]): CategoryRule[] {
  return keywords.map((keyword) => ({ keyword, categoryId }));
}

export function categoriesById(
  categories: readonly Category[] = DEFAULT_CATEGORIES,
): ReadonlyMap<string, Category> {
  return new Map(categories.map((c) => [c.id, c]));
}
