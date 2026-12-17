import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { languageStore } from '@/features/language/data/language-store';
import { healthStore, profileStore } from '@/features/profile/data/profile-store';
import { SleepSection } from '@/features/sleep/ui/sleep-section';

import { calendarStore, connectionsStore, healthDataStore } from '../../data/health-stores';
import { ConnectionsCard } from '../connections-card';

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

// A phone with Apple Health, where a watch saved last night (spec 034).
let mockAllow = true;
jest.mock('@/features/health/data/health-source', () => ({
  healthSource: {
    kind: 'appleHealth',
    available: async () => true,
    connect: async () => mockAllow,
    read: async () => ({
      sleep: [{ start: '2026-12-15T23:30', end: '2026-12-16T07:00', asleep: true }],
      steps: [],
      workouts: [],
      flowDays: [],
    }),
  },
}));
jest.mock('@/features/health/data/calendar-source', () => ({
  calendarSource: {
    available: true,
    connect: async () => true,
    // Tomorrow's first event at 07:00.
    read: async () => [{ start: '2026-12-17T07:00', allDay: false }],
  },
}));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  mockAllow = true;
  for (const s of [
    languageStore,
    profileStore,
    healthStore,
    connectionsStore,
    healthDataStore,
    calendarStore,
  ])
    s.resetForTests();
});

afterEach(() => jest.useRealTimers());

describe('Connected (spec 034)', () => {
  it('connects Apple Health, says watches come through it, and shows last night', async () => {
    await render(
      <>
        <ConnectionsCard />
        <SleepSection />
      </>,
    );
    expect(await screen.findByText(/Apple Watch, Garmin, Withings/)).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Connect')[0]!);
    expect(await screen.findByText('Connected · read at 09:00')).toBeTruthy();
    expect(screen.getByText('7 h 30 asleep')).toBeTruthy();
    expect(screen.getByText('23:30 → 07:00')).toBeTruthy();
  });

  it('plans the night around tomorrow’s first event', async () => {
    await render(
      <>
        <ConnectionsCard />
        <SleepSection />
      </>,
    );
    await fireEvent.press((await screen.findAllByText('Connect'))[1]!);
    expect(await screen.findByText('First thing tomorrow at 07:00, so up at 05:30.')).toBeTruthy();
    expect(screen.getByText('21:30')).toBeTruthy();
  });

  it('explains how to allow it after a no', async () => {
    mockAllow = false;
    await render(<ConnectionsCard />);
    await fireEvent.press((await screen.findAllByText('Connect'))[0]!);
    expect(await screen.findByText(/Not allowed/)).toBeTruthy();
  });
});
