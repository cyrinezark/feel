import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { gymStore } from '@/features/gym/data/gym-store';
import { languageStore } from '@/features/language/data/language-store';
import { medsStore, takenStore } from '@/features/meds/data/meds-store';
import { healthStore, profileStore } from '@/features/profile/data/profile-store';
import { startsStore } from '@/features/cycle/data/cycle-store';

import { moodStore } from '../../data/mood-store';
import { wakeStore } from '../../data/wake-store';
import { TodayDesk } from '../today-desk';

const metrics = {
  frame: { x: 0, y: 0, width: 1440, height: 900 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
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
jest.mock('expo-router', () => ({
  router: { navigate: (path: string) => mockNavigate(path), push: jest.fn() },
}));

const saved = (key: string): unknown => JSON.parse(mockSaved.get(key) ?? 'null');

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  mockNavigate.mockClear();
  for (const store of [
    languageStore,
    profileStore,
    healthStore,
    medsStore,
    takenStore,
    gymStore,
    startsStore,
    moodStore,
    wakeStore,
  ]) {
    store.resetForTests();
  }
  mockSaved.set('profile.v1', JSON.stringify({ done: true, name: 'Cyrine', wake: 450 }));
  mockSaved.set('profile.health.v1', '{"cycle":"yes","cycleLength":28,"lastPeriod":"2026-11-27"}');
  mockSaved.set('meds.list.v1', '[{"id":"m1","name":"Vitamin D","time":480}]');
});

afterEach(() => jest.useRealTimers());

describe('Today on a computer (spec 031)', () => {
  it('greets by name with the day, and shows every part at once', async () => {
    await render(<TodayDesk />);
    expect(await screen.findByText('Good morning, Cyrine')).toBeTruthy();
    expect(screen.getByText('Wednesday · 16-12-2026')).toBeTruthy();
    expect(screen.getByText('Cycle · day 20, luteal')).toBeTruthy();
    expect(screen.getByText('Did you eat today?')).toBeTruthy();
    expect(screen.getByText('Tonight')).toBeTruthy();
    expect(screen.getByText('Home')).toBeTruthy();
  });

  it('plans from the usual wake-up until "I\'m up", then lets the time be nudged', async () => {
    await render(<TodayDesk />);
    expect(await screen.findByText('Not up yet')).toBeTruthy();
    expect(screen.getByText(/Bed by 23:30/)).toBeTruthy();

    await fireEvent.press(screen.getByText("I'm up"));
    expect(await screen.findByLabelText('5 minutes earlier')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('5 minutes earlier'));
    expect(saved('today.wake.v1')).toEqual({ date: '2026-12-16', minutes: 9 * 60 - 5 });
  });

  it('ticks a med and picks a mood in one tap each', async () => {
    await render(<TodayDesk />);
    await fireEvent.press(await screen.findByRole('checkbox', { name: /Vitamin D/ }));
    expect(saved('meds.taken.v1')).toMatchObject({ date: '2026-12-16', ids: ['m1'] });
    await fireEvent.press(screen.getByLabelText('Good'));
    expect(saved('today.mood.v1')).toEqual({ date: '2026-12-16', level: 3 });
  });

  it('leaves out parts that are turned off', async () => {
    mockSaved.set(
      'profile.v1',
      JSON.stringify({
        done: true,
        name: 'Sam',
        modules: { food: false, home: false, cycle: false },
      }),
    );
    await render(<TodayDesk />);
    expect(await screen.findByText('Good morning, Sam')).toBeTruthy();
    expect(screen.queryByText('Did you eat today?')).toBeNull();
    expect(screen.queryByText('Home')).toBeNull();
    expect(screen.queryByText(/Cycle ·/)).toBeNull();
  });

  it('opens "Something happened?" in Mind', async () => {
    await render(<TodayDesk />);
    await fireEvent.press(await screen.findByText('Something happened?'));
    expect(mockNavigate).toHaveBeenCalledWith('/mind?log=1');
  });
});
