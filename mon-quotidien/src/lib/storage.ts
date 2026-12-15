import Storage from 'expo-sqlite/kv-store';

/** Where small saved values live. Phone: expo-sqlite (see storage.web.ts for the browser). */
export interface TextStorage {
  getItemAsync: (key: string) => Promise<string | null>;
  setItemAsync: (key: string, value: string) => Promise<void>;
  removeItemAsync: (key: string) => Promise<void>;
}

export const textStorage: TextStorage = {
  getItemAsync: (key) => Storage.getItemAsync(key),
  setItemAsync: (key, value) => Storage.setItemAsync(key, value),
  removeItemAsync: async (key) => {
    await Storage.removeItemAsync(key);
  },
};
