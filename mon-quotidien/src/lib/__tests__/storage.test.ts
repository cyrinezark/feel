import { allStores, createKvStore, onAnyLocalChange } from '../kv-store';
// Both files on purpose: the phone version and the browser version (lint resolves both to .web).
// eslint-disable-next-line import/no-duplicates
import { textStorage } from '../storage';
// eslint-disable-next-line import/no-duplicates
import { textStorage as webStorage } from '../storage.web';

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

describe('phone storage', () => {
  it('saves, reads and removes', async () => {
    await textStorage.setItemAsync('a', '1');
    expect(await textStorage.getItemAsync('a')).toBe('1');
    await textStorage.removeItemAsync('a');
    expect(await textStorage.getItemAsync('a')).toBeNull();
  });
});

describe('browser storage', () => {
  const memory = new Map<string, string>();
  beforeAll(() => {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => memory.get(k) ?? null,
          setItem: (k: string, v: string) => void memory.set(k, v),
          removeItem: (k: string) => void memory.delete(k),
        },
      },
    });
  });

  it('saves, reads and removes', async () => {
    await webStorage.setItemAsync('b', '2');
    expect(await webStorage.getItemAsync('b')).toBe('2');
    await webStorage.removeItemAsync('b');
    expect(await webStorage.getItemAsync('b')).toBeNull();
  });
});

describe('store registry', () => {
  it('lists every store and reports local changes', async () => {
    const store = createKvStore('registry.test', (json) =>
      json === null ? '' : String(JSON.parse(json)),
    );
    expect(allStores().some((s) => s.key === 'registry.test')).toBe(true);
    const changed = jest.fn();
    const stop = onAnyLocalChange(changed);
    await store.update(() => 'hello');
    expect(changed).toHaveBeenCalledWith('registry.test');
    expect(store.toJson()).toBe('"hello"');
    stop();
    await store.update(() => 'again');
    expect(changed).toHaveBeenCalledTimes(1);
  });
});
