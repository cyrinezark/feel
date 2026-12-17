import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import BodyRoute from '@/app/(tabs)/body';
import { startsStore, symptomStore } from '@/features/cycle/data/cycle-store';
import { gymStore } from '@/features/gym/data/gym-store';
import { languageStore } from '@/features/language/data/language-store';
import { healthStore, profileStore } from '@/features/profile/data/profile-store';
import { wakeStore } from '@/features/today/data/wake-store';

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
const mockParams: { section?: string } = {};
jest.mock('expo-router', () => ({
  router: { navigate: jest.fn(), push: jest.fn() },
  useLocalSearchParams: () => mockParams,
}));

const saved = (key: string): unknown => JSON.parse(mockSaved.get(key) ?? 'null');

beforeEach(() => {
  delete mockParams.section;
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  for (const store of [
    languageStore,
    profileStore,
    healthStore,
    startsStore,
    symptomStore,
    wakeStore,
    gymStore,
  ]) {
    store.resetForTests();
  }
});

afterEach(() => jest.useRealTimers());

describe('Body › Cycle (spec 008)', () => {
  it('asks the two answers first, then shows the day', async () => {
    await render(<BodyRoute />);
    expect(await screen.findByText('Set up your cycle')).toBeTruthy();
    await fireEvent.press(screen.getByText('Yes'));
    await fireEvent.press(screen.getByLabelText('Last period started: Pick a date'));
    await fireEvent.press(screen.getByLabelText('Previous month'));
    await fireEvent.press(screen.getByLabelText('27-11-2026'));
    await fireEvent.press(screen.getByText('Save'));

    expect(await screen.findByText('Day 20')).toBeTruthy();
    expect(screen.getByText('Period in about 9 days')).toBeTruthy();
    expect(saved('profile.health.v1')).toMatchObject({ cycle: 'yes', lastPeriod: '2026-11-27' });
  });

  it('logs a period start, learns the length, and can take it back', async () => {
    mockSaved.set(
      'profile.health.v1',
      '{"cycle":"yes","cycleLength":28,"lastPeriod":"2026-11-17"}',
    );
    await render(<BodyRoute />);
    expect(await screen.findByText('Day 30')).toBeTruthy();

    await fireEvent.press(screen.getByText('My period started today'));
    expect(await screen.findByText('Day 1')).toBeTruthy();
    expect(screen.getByText(/Learned from your cycles: 29 days/)).toBeTruthy();
    expect(saved('cycle.starts.v1')).toEqual(['2026-11-17', '2026-12-16']);

    await fireEvent.press(screen.getByText('Started today ✓ (tap to undo)'));
    expect(await screen.findByText('Day 30')).toBeTruthy();
  });

  it("notes today's symptoms on the phone", async () => {
    mockSaved.set(
      'profile.health.v1',
      '{"cycle":"yes","cycleLength":28,"lastPeriod":"2026-11-27"}',
    );
    await render(<BodyRoute />);
    await fireEvent.press(await screen.findByRole('checkbox', { name: /Cramps/ }));
    expect(saved('cycle.symptoms.v1')).toEqual({ '2026-12-16': ['cramps'] });
  });

  it('shows tonight in the Sleep section', async () => {
    await render(<BodyRoute />);
    await fireEvent.press(await screen.findByRole('tab', { name: 'Sleep' }));
    expect(await screen.findByText('Tonight')).toBeTruthy();
    expect(screen.getByText('07:00')).toBeTruthy();
    expect(screen.getByText('23:00')).toBeTruthy();
  });
});

describe('Body › Gym (spec 011)', () => {
  it('plans gym days, logs today, and keeps sessions with their weights', async () => {
    mockParams.section = 'gym';
    await render(<BodyRoute />);
    expect(await screen.findByText('Gym days')).toBeTruthy();

    // Wednesday 16-12-2026 is a gym day.
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Wed' }));
    expect(await screen.findByText('0 of 1')).toBeTruthy();
    await fireEvent.press(screen.getByText('I trained today'));
    expect(await screen.findByText('1 of 1')).toBeTruthy();

    // Light by default (spec 033): no sessions until "Detailed" is picked, right here.
    expect(screen.queryByText('+ New session')).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: 'Detailed' }));
    await fireEvent.press(await screen.findByText('+ New session'));
    await fireEvent.press(await screen.findByText('New session'));
    await fireEvent.press(screen.getByText('Edit'));
    await fireEvent.changeText(screen.getByLabelText('Exercise'), 'Squat');
    await fireEvent.press(screen.getByText('+ Exercise'));
    await fireEvent.press(await screen.findByLabelText('More weight, Squat'));
    expect(await screen.findByText('2.5 kg')).toBeTruthy();

    expect(saved('gym.v1')).toMatchObject({
      days: [false, false, true, false, false, false, false],
      done: ['2026-12-16'],
      sessions: [{ name: 'New session', exercises: [{ name: 'Squat', grams: 2500 }] }],
    });
  });
});
