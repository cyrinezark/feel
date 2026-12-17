import { createKvStore } from '@/lib/kv-store';

import type { ShareState } from '../../domain';
import type { ShareApi } from '../share-api';
import { shareStore } from '../share-store';
import { adoptShared, pullShared, pushChange, split, syncEverything } from '../share-sync';
import type { Cloud, CloudRow } from '../sync';

const mockSaved = new Map<string, string>();
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemAsync: async (key: string) => mockSaved.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      mockSaved.set(key, value);
    },
    removeItemAsync: async (key: string) => mockSaved.delete(key),
  },
}));

function fakeCloud(rows: CloudRow[] = []): Cloud & { rows: CloudRow[] } {
  const cloud = {
    rows,
    fetchAll: async () => cloud.rows,
    upsert: async (next: CloudRow[]) => {
      cloud.rows = cloud.rows.filter((r) => !next.some((n) => n.key === r.key)).concat(next);
    },
  };
  return cloud;
}

const text = (json: string | null) => (json === null ? '' : String(JSON.parse(json)));
const pantry = createKvStore('food.pantry.v1', text);
const chores = createKvStore('home.v1', text);
const mood = createKvStore('mind.v1', text);
const stores = [pantry, chores, mood];

const together: ShareState = {
  shareId: 'home-1',
  members: [
    { name: 'Cyrine', me: true },
    { name: 'Sam', me: false },
  ],
};

function fakeApi(state: ShareState, home = fakeCloud()): ShareApi & { home: typeof home } {
  return {
    home,
    load: async () => state,
    invite: async () => ({ code: 'ABCDEFGH' }),
    join: async () => 'ok',
    leave: async () => true,
    cloud: () => home,
    watch: () => () => {},
  };
}

beforeEach(() => {
  mockSaved.clear();
  for (const s of [...stores, shareStore]) s.resetForTests();
});

describe('sharing the home (spec 030)', () => {
  it('sends only groceries, pantry and chores to the shared home', async () => {
    await pantry.update(() => 'eggs');
    await mood.update(() => 'calm');
    const api = fakeApi(together);
    const own = fakeCloud();
    await syncEverything(api, own, stores);
    expect(api.home.rows.map((r) => r.key)).toEqual(['food.pantry.v1']);
    expect(own.rows.map((r) => r.key)).toEqual(['mind.v1']);
  });

  it('keeps everything in the own account when not sharing', async () => {
    await pantry.update(() => 'eggs');
    const own = fakeCloud();
    await syncEverything(fakeApi({ shareId: null, members: [] }), own, stores);
    expect(own.rows.map((r) => r.key)).toEqual(['food.pantry.v1']);
    expect(split(stores, false).shared).toEqual([]);
  });

  it('routes each change to the right place', async () => {
    const api = fakeApi(together);
    const own = fakeCloud();
    await syncEverything(api, own, stores);
    await chores.update(() => 'dishes');
    await mood.update(() => 'tired');
    await pushChange(api, own, 'home.v1', stores);
    await pushChange(api, own, 'mind.v1', stores);
    expect(api.home.rows.map((r) => r.key)).toEqual(['home.v1']);
    expect(own.rows.map((r) => r.key)).toEqual(['mind.v1']);
  });

  it('takes what the others just ticked', async () => {
    const api = fakeApi(together);
    await syncEverything(api, fakeCloud(), stores);
    api.home.rows = [
      { key: 'food.pantry.v1', json: '"milk"', updatedAt: '2030-01-01T00:00:00.000Z' },
    ];
    await pullShared(api, stores);
    expect(pantry.getSnapshot().value).toBe('milk');
  });

  it('a person who joins takes the home’s lists and brings the missing ones', async () => {
    await pantry.update(() => 'my old list');
    await chores.update(() => 'my chores');
    const home = fakeCloud([
      { key: 'food.pantry.v1', json: '"our list"', updatedAt: '2026-01-01T00:00:00.000Z' },
    ]);
    await adoptShared(fakeApi(together, home), 'home-1', stores);
    expect(pantry.getSnapshot().value).toBe('our list');
    expect(home.rows.map((r) => r.key).sort()).toEqual(['food.pantry.v1', 'home.v1']);
  });

  it('keeps the last known home when the server cannot be reached', async () => {
    await shareStore.update(() => together);
    const api = { ...fakeApi(together), load: () => Promise.reject(new Error('offline')) };
    await syncEverything(api, fakeCloud(), stores);
    expect(shareStore.getSnapshot().value.shareId).toBe('home-1');
  });
});
