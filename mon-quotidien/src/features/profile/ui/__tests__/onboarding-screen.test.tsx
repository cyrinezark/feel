import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { languageStore } from '@/features/language/data/language-store';
import { medsStore } from '@/features/meds/data/meds-store';
import { allStores } from '@/lib/kv-store';

import { healthStore, profileStore } from '../../data/profile-store';
import { OnboardingScreen } from '../onboarding-screen';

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

const mockMorning = jest.fn();
jest.mock('@/features/reminders/ui/use-reminders', () => ({
  setMorningTime: async (time: unknown) => mockMorning('time', time),
  setMorningEnabled: async (on: boolean) => mockMorning('enabled', on),
}));

const saved = (key: string): unknown => JSON.parse(mockSaved.get(key) ?? 'null');

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 9, 0), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  mockMorning.mockClear();
  for (const store of [languageStore, profileStore, healthStore, medsStore]) {
    store.resetForTests();
  }
});

afterEach(() => jest.useRealTimers());

describe('First launch (spec 003)', () => {
  it('asks a few questions, saves the answers, and ends on "Open Today"', async () => {
    await render(<OnboardingScreen />);
    await fireEvent.changeText(screen.getByLabelText('What should we call you?'), 'Cyrine');
    await fireEvent.press(screen.getByText('Start'));

    // 1 About you
    expect(await screen.findByText('About you, Cyrine')).toBeTruthy();
    await fireEvent.press(screen.getByText('Woman'));
    await fireEvent.press(screen.getByText('she/her'));
    await fireEvent.press(screen.getByText('Next'));

    // 2 Body: cycle, length and last period
    await fireEvent.press(await screen.findByText('Yes'));
    await fireEvent.press(screen.getByLabelText('Longer'));
    await fireEvent.press(screen.getByLabelText('Last period started: Pick a date'));
    await fireEvent.press(screen.getByLabelText('Previous month'));
    await fireEvent.press(screen.getByLabelText('27-11-2026'));
    await fireEvent.press(screen.getByText('Next'));

    // 3 Hormones: skipped
    await fireEvent.press(await screen.findByText('Skip this'));
    // 4 Days
    await fireEvent.press(await screen.findByLabelText('Sat'));
    await fireEvent.press(screen.getByText('Next'));
    // 5 Habits
    // Coffee comes first, then alcohol: both have a "No".
    await fireEvent.press((await screen.findAllByText('No'))[0] ?? screen.getByText('Habits'));
    expect(screen.queryByText(/coffee/i)).toBeTruthy(); // the question only
    await fireEvent.press(screen.getByText('Next'));
    // 6 Meds
    await fireEvent.press(await screen.findByText('Yes'));
    await fireEvent.changeText(screen.getByLabelText('Name'), 'Vitamin D');
    await fireEvent.press(screen.getByText('Add'));
    await fireEvent.press(screen.getByText('Next'));
    // 7 Modules: gym off
    await fireEvent.press(await screen.findByRole('switch', { name: 'Gym' }));
    await fireEvent.press(screen.getByText('Next'));
    // 8 Mind
    await fireEvent.press(await screen.findByText('ADHD'));
    await fireEvent.press(screen.getByText('Next'));
    // 9 Last thing
    await fireEvent.press(await screen.findByText('08:00'));
    await fireEvent.press(screen.getByText('Finish'));

    expect(await screen.findByText("You're set, Cyrine")).toBeTruthy();
    expect(screen.getByText(/See you at 08:00/)).toBeTruthy();
    expect(screen.queryByText(/coffee/i)).toBeNull();

    expect(saved('profile.v1')).toMatchObject({
      done: false,
      name: 'Cyrine',
      pronouns: 'she',
      workDays: [true, true, true, true, true, true, false],
      modules: { gym: false, food: true },
    });
    expect(saved('profile.health.v1')).toMatchObject({
      gender: 'woman',
      cycle: 'yes',
      cycleLength: 29,
      lastPeriod: '2026-11-27',
      coffee: 'no',
      mindProfiles: ['adhd'],
    });
    expect(saved('meds.list.v1')).toEqual([
      expect.objectContaining({ name: 'Vitamin D', time: 480 }),
    ]);
    expect(mockMorning).toHaveBeenCalledWith('time', { hour: 8, minute: 0 });
    expect(mockMorning).toHaveBeenCalledWith('enabled', true);

    await fireEvent.press(screen.getByText('Open Today'));
    expect(saved('profile.v1')).toMatchObject({ done: true });
  });

  it('keeps health answers off the account', () => {
    const synced = allStores().map((store) => store.key);
    expect(synced).toContain('profile.v1');
    expect(synced).not.toContain('profile.health.v1');
    expect(synced).not.toContain('meds.list.v1');
    expect(synced).not.toContain('meds.taken.v1');
  });

  it('can be skipped to the end', async () => {
    await render(<OnboardingScreen />);
    await fireEvent.press(screen.getByText('Start'));
    for (let i = 0; i < 8; i++) await fireEvent.press(await screen.findByText('Skip this'));
    await fireEvent.press(await screen.findByText('Skip this'));
    expect(await screen.findByText("You're set, friend")).toBeTruthy();
  });
});
