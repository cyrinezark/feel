import { createKvStore } from '@/lib/kv-store';

import { pushOne, syncAll, type Cloud, type CloudRow } from '../sync';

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

const parseNumber = (json: string | null) => (json === null ? 0 : Number(JSON.parse(json)));
const store = createKvStore('test.number', parseNumber);

beforeEach(() => {
  mockSaved.clear();
  store.resetForTests();
});

describe('syncAll', () => {
  it('a new phone gets the values from the account', async () => {
    const cloud = fakeCloud([
      { key: 'test.number', json: '42', updatedAt: '2026-12-15T08:00:00.000Z' },
    ]);
    await syncAll(cloud, [store]);
    expect(store.getSnapshot().value).toBe(42);
  });

  it('sends what was typed before signing in', async () => {
    await store.update(() => 7);
    const cloud = fakeCloud();
    await syncAll(cloud, [store]);
    expect(cloud.rows).toEqual([expect.objectContaining({ key: 'test.number', json: '7' })]);
  });

  it('keeps the most recent change', async () => {
    await store.update(() => 7); // now, on this device
    const cloud = fakeCloud([
      { key: 'test.number', json: '1', updatedAt: '2000-01-01T00:00:00.000Z' },
    ]);
    await syncAll(cloud, [store]);
    expect(store.getSnapshot().value).toBe(7);
    expect(cloud.rows[0]?.json).toBe('7');
  });

  it('a pulled value is kept after reopening the app', async () => {
    const cloud = fakeCloud([
      { key: 'test.number', json: '5', updatedAt: '2030-01-01T00:00:00.000Z' },
    ]);
    await syncAll(cloud, [store]);
    store.resetForTests();
    await store.load();
    expect(store.getSnapshot().value).toBe(5);
    expect(store.getUpdatedAt()).toBe('2030-01-01T00:00:00.000Z');
  });
});

describe('pushOne', () => {
  it('sends a value right after it changed', async () => {
    await store.update(() => 3);
    const cloud = fakeCloud();
    await pushOne(cloud, 'test.number', [store]);
    expect(cloud.rows[0]?.json).toBe('3');
  });

  it('does nothing for an unknown or never-changed value', async () => {
    const cloud = fakeCloud();
    await pushOne(cloud, 'nope', [store]);
    await pushOne(cloud, 'test.number', [store]);
    expect(cloud.rows).toEqual([]);
  });
});
