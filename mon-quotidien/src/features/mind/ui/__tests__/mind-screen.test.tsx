import { fireEvent, render as rtlRender, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import MindRoute from '@/app/(tabs)/mind';
import { languageStore } from '@/features/language/data/language-store';
import { allStores } from '@/lib/kv-store';

import { mindStore } from '../../data/mind-store';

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
let mockParams: { log?: string } = {};
jest.mock('expo-router', () => ({
  router: { navigate: jest.fn(), push: jest.fn() },
  useLocalSearchParams: () => mockParams,
}));

const saved = () => JSON.parse(mockSaved.get('mind.v1') ?? 'null');
let openURL: jest.SpyInstance;

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 16, 21, 30), doNotFake: ['queueMicrotask'] });
  mockSaved.clear();
  mockParams = {};
  languageStore.resetForTests();
  mindStore.resetForTests();
  openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
});

afterEach(() => {
  jest.useRealTimers();
  openURL.mockRestore();
});

async function logOne(kind: string, level: number) {
  await fireEvent.press(await screen.findByText('Log a moment'));
  await fireEvent.press(screen.getByText(kind));
  await fireEvent.press(screen.getByLabelText(`${level}/10`));
  await fireEvent.press(screen.getByText('Save'));
}

describe('Mind (spec 007)', () => {
  it('always shows the help line, one tap to call 3114', async () => {
    await render(<MindRoute />);
    await fireEvent.press(await screen.findByText('Need to talk now? 3114 · free, 24/7'));
    expect(openURL).toHaveBeenCalledWith('tel:3114');
  });

  it('logs a light moment and offers a skill that fits, without alarms', async () => {
    await render(<MindRoute />);
    await logOne('Conflict', 4);
    expect(await screen.findByText('Try now')).toBeTruthy();
    expect(screen.queryByText('Call 3114 — suicide prevention, free, 24/7')).toBeNull();
    expect(screen.getByText('Pause before acting on an urge.')).toBeTruthy(); // STOP first
    expect(saved().moments[0]).toMatchObject({
      kinds: ['conflict'],
      level: 4,
      minute: 21 * 60 + 30,
    });
    expect(screen.getByText('1 moment today')).toBeTruthy();
  });

  it('after a crisis, help lines come first, then TIPP', async () => {
    await render(<MindRoute />);
    await logOne('Crisis', 9);
    expect(await screen.findByText('Call 3114 — suicide prevention, free, 24/7')).toBeTruthy();
    await fireEvent.press(screen.getByText('Call 112 — emergency'));
    expect(openURL).toHaveBeenCalledWith('tel:112');
    expect(
      screen.getByText('Bring the body down fast when the emotion is very strong.'),
    ).toBeTruthy();
  });

  it('remembers what helped', async () => {
    await render(<MindRoute />);
    await logOne('Anxiety', 5);
    await fireEvent.press(
      (await screen.findAllByRole('checkbox', { name: 'Paced breathing' }))[0]!,
    );
    expect(saved().moments[0].helped).toEqual(['breathing']);
    expect(await screen.findByText('once')).toBeTruthy();
  });

  it('needs a kind before saving', async () => {
    await render(<MindRoute />);
    await fireEvent.press(await screen.findByText('Log a moment'));
    await fireEvent.press(screen.getByText('Save'));
    expect(saved()).toBeNull();
  });

  it('opens the form straight away from "Something happened?"', async () => {
    mockParams = { log: '1' };
    await render(<MindRoute />);
    expect(await screen.findByText('What is it?')).toBeTruthy();
  });

  it('suggests talking to someone after 3 crisis days in a row', async () => {
    const m = (id: string, date: string) => ({
      id,
      date,
      minute: 600,
      kinds: ['crisis'],
      level: 9,
      note: '',
      helped: [],
    });
    mockSaved.set(
      'mind.v1',
      JSON.stringify({
        moments: [m('a', '2026-12-14'), m('b', '2026-12-15'), m('c', '2026-12-16')],
      }),
    );
    await render(<MindRoute />);
    expect(await screen.findByText(/Several hard days in a row/)).toBeTruthy();
  });

  it('has skill cards and calm tools', async () => {
    await render(<MindRoute />);
    await fireEvent.press(await screen.findByRole('tab', { name: 'Skills' }));
    await fireEvent.press(screen.getByText('DEAR MAN'));
    expect(screen.getByText('1. Describe the facts.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Calm' }));
    await fireEvent.press(screen.getByLabelText('Bubble wrap 1'));
    expect(screen.getByText('1 popped')).toBeTruthy();
  });

  it('never sends moments to the account', () => {
    expect(allStores().map((s) => s.key)).not.toContain('mind.v1');
  });
});
