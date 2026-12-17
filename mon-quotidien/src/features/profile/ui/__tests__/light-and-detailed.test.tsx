import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TodayRoute from '@/app/(tabs)/index';
import { languageStore } from '@/features/language/data/language-store';
import { moodStore } from '@/features/today/data/mood-store';
import { wakeStore } from '@/features/today/data/wake-store';

import { healthStore, profileStore } from '../../data/profile-store';
import { ProfileCard } from '../profile-card';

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

const profile = () => JSON.parse(mockSaved.get('profile.v1') ?? 'null');

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  for (const s of [languageStore, profileStore, healthStore, wakeStore, moodStore])
    s.resetForTests();
});

afterEach(() => jest.useRealTimers());

describe('light and detailed parts in Me (spec 033)', () => {
  it('starts light and switches one part to detailed', async () => {
    await render(<ProfileCard />);
    expect((await screen.findAllByRole('radio', { name: 'Light' })).length).toBe(3);
    await fireEvent.press(screen.getAllByRole('radio', { name: 'Detailed' })[0]!);
    expect(profile().detailed).toEqual(['food']);
  });

  it('explains the wheel and the list, and saves the choice', async () => {
    await render(<ProfileCard />);
    expect(await screen.findByText(/One part per screen/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: 'List' }));
    expect(profile().todayView).toBe('list');
    expect(await screen.findByText(/Every part on one page/)).toBeTruthy();
  });
});

describe('Today as a list (spec 033)', () => {
  it('shows every part on one page, without the wheel', async () => {
    mockSaved.set('profile.v1', JSON.stringify({ done: true, name: 'Cyrine', todayView: 'list' }));
    await render(<TodayRoute />);
    expect(await screen.findByText('Good morning, Cyrine')).toBeTruthy();
    expect(screen.getByText('Did you eat today?')).toBeTruthy();
    expect(screen.getByText('Bed by')).toBeTruthy();
    expect(screen.queryByRole('tablist')).toBeNull();
  });
});
