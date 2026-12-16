import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeRoute from '@/app/(tabs)/home';
import { languageStore } from '@/features/language/data/language-store';

import { homeStore } from '../../data/home-store';
import type { Chore } from '../../domain';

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

const saved = () => JSON.parse(mockSaved.get('home.v1') ?? 'null');
const chore = (id: string, name: string, everyDays: number, lastDone: string | null): Chore => ({
  id,
  name,
  icon: 'home',
  everyDays,
  lastDone,
  snoozedUntil: null,
  created: '2026-12-01',
});

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  languageStore.resetForTests();
  homeStore.resetForTests();
});

afterEach(() => jest.useRealTimers());

describe('Home (spec 017)', () => {
  it('starts empty with a good rhythm that can be added in one tap', async () => {
    await render(<HomeRoute />);
    expect(await screen.findByText('A good rhythm for one person')).toBeTruthy();
    await fireEvent.press(screen.getByText('Add these'));
    expect(await screen.findByText('All chores')).toBeTruthy();
    expect(saved().chores.map((c: Chore) => c.name)).toEqual([
      'Laundry',
      'Towels',
      'Sheets',
      'Check the fridge',
      'Evening tidy',
      'Bins',
    ]);
  });

  it('adds a chore with its rhythm', async () => {
    await render(<HomeRoute />);
    await fireEvent.press(await screen.findByText('Add a chore'));
    await fireEvent.changeText(screen.getByLabelText('Chore'), 'Water the plants');
    await fireEvent.press(screen.getByText('every 3 days'));
    await fireEvent.press(screen.getByText('Add it'));
    expect(saved().chores[0]).toMatchObject({
      name: 'Water the plants',
      everyDays: 3,
      icon: 'leaf',
    });
    expect(await screen.findByText('1 thing due today')).toBeTruthy();
  });

  it('marks a due chore done, with undo', async () => {
    mockSaved.set(
      'home.v1',
      JSON.stringify({ chores: [chore('l', 'Laundry', 4, '2026-12-10')], log: [] }),
    );
    await render(<HomeRoute />);
    await fireEvent.press(await screen.findByText('Done'));
    expect(await screen.findByText('All done for today. Enjoy your space.')).toBeTruthy();
    expect(saved().chores[0].lastDone).toBe('2026-12-16');
    expect(screen.getByText('Laundry done.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Undo'));
    expect(await screen.findByText('1 thing due today')).toBeTruthy();
    expect(saved().chores[0].lastDone).toBe('2026-12-10');
  });

  it('"Later" moves a chore to tomorrow', async () => {
    mockSaved.set(
      'home.v1',
      JSON.stringify({ chores: [chore('b', 'Bins', 3, '2026-12-12')], log: [] }),
    );
    await render(<HomeRoute />);
    await fireEvent.press(await screen.findByLabelText('Later: Bins'));
    expect(await screen.findByText('Nothing due today')).toBeTruthy();
    expect(saved().chores[0].snoozedUntil).toBe('2026-12-17');
  });

  it('removes a chore', async () => {
    mockSaved.set(
      'home.v1',
      JSON.stringify({ chores: [chore('s', 'Sheets', 14, '2026-12-10')], log: [] }),
    );
    await render(<HomeRoute />);
    await fireEvent.press(await screen.findByLabelText('Remove Sheets'));
    expect(saved().chores).toEqual([]);
  });

  it('speaks French with neutral wording', async () => {
    mockSaved.set('settings.language.v1', '"fr"');
    await render(<HomeRoute />);
    expect(await screen.findByText('Un bon rythme pour une personne')).toBeTruthy();
    expect(screen.getByText('Ajouter une tâche')).toBeTruthy();
  });
});
