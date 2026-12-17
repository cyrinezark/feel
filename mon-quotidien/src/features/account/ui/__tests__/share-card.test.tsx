import { fireEvent, render, screen } from '@testing-library/react-native';

import { foodLogStore, pantryStore } from '@/features/food/data/food-store';
import { languageStore } from '@/features/language/data/language-store';
import { profileStore } from '@/features/profile/data/profile-store';

import type { ShareState } from '../../domain';
import { shareStore } from '../../data/share-store';
import { ShareCard } from '../share-card';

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

// A pretend server: one home, where Sam already shares the pantry.
const mockServer: { state: ShareState; home: { key: string; json: string; updatedAt: string }[] } =
  {
    state: { shareId: null, members: [] },
    home: [],
  };
const mockJoin = jest.fn(async (_code: string, _name: string) => 'ok');
jest.mock('../../data/share-api', () => ({
  shareApi: {
    load: async () => mockServer.state,
    invite: async () => {
      mockServer.state = { shareId: 'home-1', members: [{ name: 'Cyrine', me: true }] };
      return { code: 'K7MQ2PXR' };
    },
    join: async (code: string, name: string) => {
      const result = await mockJoin(code, name);
      if (result === 'ok')
        mockServer.state = {
          shareId: 'home-1',
          members: [
            { name: 'Sam', me: false },
            { name, me: true },
          ],
        };
      return result;
    },
    leave: async () => {
      mockServer.state = { shareId: null, members: [] };
      return true;
    },
    cloud: () => ({ fetchAll: async () => mockServer.home, upsert: async () => {} }),
    watch: () => () => {},
  },
}));
jest.mock('../../data/supabase', () => ({
  accountsConfigured: true,
  supabase: jest.fn(),
  supabaseCloud: { fetchAll: async () => [], upsert: async () => {} },
}));
jest.mock('../use-account', () => ({
  ...jest.requireActual('../use-account'),
  useAccount: () => ({ email: 'cyrine@example.com', ready: true, recovering: false }),
}));

beforeEach(() => {
  mockSaved.clear();
  mockServer.state = { shareId: null, members: [] };
  mockServer.home = [];
  jest.clearAllMocks();
  for (const s of [languageStore, profileStore, shareStore, pantryStore, foodLogStore])
    s.resetForTests();
});

describe('Sharing the home in Me (spec 030)', () => {
  it('says exactly what is shared, and makes a code to give', async () => {
    await render(<ShareCard />);
    expect(
      await screen.findByText(/Your health, mood, money and everything else stay yours/),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Invite someone'));
    expect(await screen.findByText('K7MQ 2PXR')).toBeTruthy();
    expect(screen.getByText(/It works once, for 48 hours/)).toBeTruthy();
  });

  it('joins with a typed code and takes the home’s grocery list', async () => {
    mockServer.home = [
      {
        key: 'food.pantry.v1',
        json: JSON.stringify({
          items: [],
          groceries: [{ id: 'g1', name: 'Oat milk', done: false }],
        }),
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
    ];
    await render(<ShareCard />);
    await fireEvent.changeText(await screen.findByLabelText('Code someone gave you'), 'k7mq-2pxr');
    await fireEvent.press(screen.getByText('Join'));
    expect(await screen.findByText('Done. You now share the lists with them.')).toBeTruthy();
    expect(mockJoin).toHaveBeenCalledWith('K7MQ2PXR', 'cyrine');
    expect(screen.getByText('Shared with Sam')).toBeTruthy();
    expect(mockSaved.get('food.pantry.v1')).toContain('Oat milk');
  });

  it('explains a code that does not work, without calling the server for a typo', async () => {
    await render(<ShareCard />);
    await fireEvent.changeText(await screen.findByLabelText('Code someone gave you'), 'ABC');
    await fireEvent.press(screen.getByText('Join'));
    expect(await screen.findByText(/This code does not work/)).toBeTruthy();
    expect(mockJoin).not.toHaveBeenCalled();
    mockJoin.mockResolvedValueOnce('badCode');
    await fireEvent.changeText(screen.getByLabelText('Code someone gave you'), 'K7MQ2PXR');
    await fireEvent.press(screen.getByText('Join'));
    expect(mockJoin).toHaveBeenCalled();
  });

  it('stops sharing after a second tap', async () => {
    mockServer.state = {
      shareId: 'home-1',
      members: [
        { name: 'Cyrine', me: true },
        { name: 'Sam', me: false },
      ],
    };
    await shareStore.update(() => mockServer.state);
    await render(<ShareCard />);
    await fireEvent.press(await screen.findByText('Stop sharing'));
    expect(screen.getByText(/Your lists stay on this phone/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Yes, stop'));
    expect(await screen.findByLabelText('Code someone gave you')).toBeTruthy();
    expect(screen.queryByText('Shared with Sam')).toBeNull();
  });
});
