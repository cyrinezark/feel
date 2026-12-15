import { categorize, containsWord } from '../categorize';
import { DEFAULT_CATEGORIES, DEFAULT_RULES, UNCATEGORIZED_ID } from '../categories';

describe('containsWord', () => {
  it('finds a whole word, ignoring case', () => {
    expect(containsWord('Payment from CAF BOUCHES DU RHONE', 'caf')).toBe(true);
    expect(containsWord('Apple.com/bill', 'apple')).toBe(true);
  });

  it('does not match a word inside another word', () => {
    expect(containsWord('Payment from M. GARIBALDI ALEXIS', 'aldi')).toBe(false);
    expect(containsWord('Café du coin', 'caf')).toBe(false);
  });

  it('ignores an empty keyword', () => {
    expect(containsWord('Carrefour', '  ')).toBe(false);
  });
});

describe('categorize (real cases from the December 2026 Revolut statement)', () => {
  it.each([
    ['To pocket EUR En + from EUR', 'savings'],
    ['Pocket Withdrawal', 'savings'],
    ['Payment from ZARKOUNA CYRINE', 'internal'],
    ['Payment from CAF BOUCHES DU RHONE', 'income'],
    ['To New Home Immo', 'rent'],
    ['Free Telecom', 'bills'],
    ['Carrefour', 'groceries'],
    ['Métropole Aix-Marseille-Provence', 'transport'],
    ['Payment from M. GARIBALDI ALEXIS', 'friends'],
    ['To Daniel El Khoury', 'friends'],
    ['Cabinet Marseill', 'health'],
    ['Ei Milice Jean', UNCATEGORIZED_ID],
  ])('"%s" → %s', (description, expected) => {
    expect(categorize(description)).toBe(expected);
  });

  it("applies the user's rules before the default rules", () => {
    expect(categorize('Carrefour', [{ keyword: 'carrefour', categoryId: 'home' }])).toBe('home');
  });

  it('every default rule points to an existing category', () => {
    const ids = new Set(DEFAULT_CATEGORIES.map((c) => c.id));
    for (const rule of DEFAULT_RULES) expect(ids.has(rule.categoryId)).toBe(true);
  });
});
