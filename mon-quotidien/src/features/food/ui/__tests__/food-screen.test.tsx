import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import FoodRoute from '@/app/(tabs)/food';
import { allStores } from '@/lib/kv-store';
import { languageStore } from '@/features/language/data/language-store';
import { healthStore, profileStore } from '@/features/profile/data/profile-store';

import { foodLogStore, pantryStore } from '../../data/food-store';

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
jest.mock('expo-router', () => ({ router: { navigate: jest.fn(), push: jest.fn() } }));

const saved = (key: string) => JSON.parse(mockSaved.get(key) ?? 'null');
const withNumbers = () =>
  mockSaved.set('profile.v1', JSON.stringify({ done: true, detailed: ['food'] }));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 12, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  for (const s of [languageStore, foodLogStore, pantryStore, profileStore, healthStore])
    s.resetForTests();
});

afterEach(() => jest.useRealTimers());

describe('Food (spec 009)', () => {
  it('is light by default: did you eat, did you drink, no numbers (spec 033)', async () => {
    await render(<FoodRoute />);
    await fireEvent.press(await screen.findByRole('checkbox', { name: 'Lunch' }));
    expect(saved('food.log.v1').meals).toEqual({ '2026-12-16': ['lunch'] });
    expect(await screen.findByText('1 meal · 0 glasses today')).toBeTruthy();
    expect(screen.queryByLabelText('kcal (optional)')).toBeNull();

    await fireEvent.press(screen.getByRole('radio', { name: 'Detailed' }));
    expect(await screen.findByLabelText('kcal (optional)')).toBeTruthy();
  });

  it('adds a food and counts it, then offers it again in one tap', async () => {
    withNumbers();
    await render(<FoodRoute />);
    await fireEvent.changeText(await screen.findByLabelText('What'), 'Omelette');
    await fireEvent.changeText(screen.getByLabelText('kcal (optional)'), '320');
    await fireEvent.changeText(screen.getByLabelText('Protein g (optional)'), '21');
    await fireEvent.press(screen.getByText('Add'));
    expect(await screen.findByLabelText('Energy: 320 kcal')).toBeTruthy();
    expect(screen.getByLabelText('Protein: 21 g')).toBeTruthy();
    await fireEvent.press(screen.getByText('+ Omelette'));
    expect(await screen.findByLabelText('Energy: 640 kcal')).toBeTruthy();
    await fireEvent.press(screen.getAllByLabelText('Remove Omelette')[0]!);
    expect(await screen.findByLabelText('Energy: 320 kcal')).toBeTruthy();
  });

  it('counts glasses of water against the goal', async () => {
    await render(<FoodRoute />);
    await fireEvent.press(await screen.findByText('+ Glass'));
    await fireEvent.press(screen.getByText('+ Glass'));
    expect(screen.getByLabelText('Water: 2 of 8 glasses')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('One glass less'));
    expect(screen.getByLabelText('Water: 1 of 8 glasses')).toBeTruthy();
  });

  it('measures against goals only once they are set', async () => {
    withNumbers();
    await render(<FoodRoute />);
    expect(await screen.findByText('Your own goals, only if you want them')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('kcal a day'), '1900');
    await fireEvent.changeText(screen.getByLabelText('Protein g a day'), '90');
    await fireEvent.press(screen.getByText('Save goals'));
    expect(await screen.findByText('1900 kcal · 90 g a day')).toBeTruthy();
    expect(screen.getByLabelText('Energy: 0 kcal of 1900 kcal')).toBeTruthy();
  });

  it('pantry: used up goes on the grocery list, bought comes back', async () => {
    await render(<FoodRoute />);
    await fireEvent.press(await screen.findByRole('tab', { name: 'Pantry' }));
    await fireEvent.changeText(screen.getByLabelText('Something you have'), 'Eggs');
    await fireEvent.press(screen.getByText('Add'));
    await fireEvent.press(await screen.findByLabelText('Eggs: have'));
    await fireEvent.press(screen.getByLabelText('Eggs: running low'));
    expect(screen.getByLabelText('Eggs: used up')).toBeTruthy();
    // Ideas never count what is used up.
    expect(
      screen.getByText('Add what you have in the Pantry and ideas will come from it.'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Groceries · 1' }));
    await fireEvent.press(screen.getByLabelText('Eggs: bought'));
    expect(
      await screen.findByText('Nothing to buy. Things you mark used up land here.'),
    ).toBeTruthy();
    expect(saved('food.pantry.v1').items[0].stock).toBe('have');
  });

  it('suggests meals from what is at home', async () => {
    mockSaved.set(
      'food.pantry.v1',
      JSON.stringify({
        items: [
          { id: 'e', name: 'Eggs', stock: 'have' },
          { id: 'c', name: 'Cheese', stock: 'low' },
        ],
        extras: [],
      }),
    );
    await render(<FoodRoute />);
    expect(await screen.findByText('Cheese omelette')).toBeTruthy();
    expect(screen.getByText(/uses 2 of 2 things you have/)).toBeTruthy();
  });

  it('keeps what was eaten on the device, and syncs only the pantry', () => {
    const synced = allStores().map((s) => s.key);
    expect(synced).not.toContain('food.log.v1');
    expect(synced).toContain('food.pantry.v1');
  });
});
