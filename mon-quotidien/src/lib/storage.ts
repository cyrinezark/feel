import Storage from 'expo-sqlite/kv-store';

/** Where small saved values live. Phone: expo-sqlite (see storage.web.ts for the browser). */
export interface TextStorage {
  getItemAsync: (key: string) => Promise<string | null>;
  setItemAsync: (key: string, value: string) => Promise<void>;
}

export const textStorage: TextStorage = Storage;
