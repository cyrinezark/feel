import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TodayRoute from '@/app/(tabs)/index';
import { languageStore } from '@/features/language/data/language-store';
import { allStores } from '@/lib/kv-store';
import { moodStore } from '../../data/mood-store';
import { wakeStore } from '../../data/wake-store';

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

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  router: { navigate: jest.fn(), push: (path: string) => mockPush(path) },
}));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 7, 42), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  languageStore.resetForTests();
  wakeStore.resetForTests();
  moodStore.resetForTests();
  mockPush.mockClear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('Today (spec 031)', () => {
  it('greets, shows the time and saves "I\'m up" with today\'s date', async () => {
    await render(<TodayRoute />);
    expect(await screen.findByText('Good morning')).toBeTruthy();
    expect(screen.getByText('07:42')).toBeTruthy();

    await fireEvent.press(screen.getByText("I'm up"));
    expect(JSON.parse(mockSaved.get('today.wake.v1') ?? 'null')).toEqual({
      date: '2026-12-16',
      minutes: 462,
    });
    expect(await screen.findByText('Not yet')).toBeTruthy();
    expect(screen.getAllByText('Up at').length).toBeGreaterThan(0);
    expect(
      screen.getByLabelText(
        'Energy today: best focus around 10:42, a dip around 14:42, bed at 23:42',
      ),
    ).toBeTruthy();
  });

  it('can take "I\'m up" back', async () => {
    mockSaved.set('today.wake.v1', '{"date":"2026-12-16","minutes":420}');
    await render(<TodayRoute />);
    expect(await screen.findByText('Not yet')).toBeTruthy();
    await fireEvent.press(screen.getByText('Not yet'));
    expect(await screen.findByText("I'm up")).toBeTruthy();
  });

  it('shows every part on the wheel and opens Me from the round button', async () => {
    await render(<TodayRoute />);
    await screen.findByText('Good morning');
    for (const name of ['Overview', 'Hello', 'Mood', 'Food', 'Cycle', 'Gym', 'Money', 'Home']) {
      expect(screen.getByRole('tab', { name })).toBeTruthy();
    }
    await fireEvent.press(screen.getByLabelText('Settings'));
    expect(mockPush).toHaveBeenCalledWith('/settings');
  });

  it('shows the overview bubbles with the wake time', async () => {
    mockSaved.set('today.wake.v1', '{"date":"2026-12-16","minutes":420}');
    await render(<TodayRoute />);
    expect(await screen.findByText('Hello again')).toBeTruthy();
    expect(screen.getByLabelText('Up at: 07:00')).toBeTruthy();
    expect(screen.getByText('One thing left today')).toBeTruthy();
  });

  it('keeps the mood on the phone only', async () => {
    await render(<TodayRoute />);
    await screen.findByText('Good morning');
    await fireEvent.press(screen.getByRole('tab', { name: 'Mood' }));
    await fireEvent.press(await screen.findByRole('radio', { name: 'Good' }));
    expect(JSON.parse(mockSaved.get('today.mood.v1') ?? 'null')).toEqual({
      date: '2026-12-16',
      level: 3,
    });
    expect(allStores().map((store) => store.key)).not.toContain('today.mood.v1');
  });

  it('still shows the parts with no data, and says what to set up', async () => {
    await render(<TodayRoute />);
    await screen.findByText('Good morning');
    // Food is light by default (spec 033): nothing to set up, the meals are right there.
    const steps: [string, string][] = [
      ['Food', 'Lunch'],
      ['Cycle', 'Set up the cycle ›'],
      ['Gym', 'Set up gym days ›'],
      ['Home', 'Add chores ›'],
    ];
    for (const [part, action] of steps) {
      await fireEvent.press(screen.getByRole('tab', { name: part }));
      expect(await screen.findByText(action)).toBeTruthy();
    }
  });
});
