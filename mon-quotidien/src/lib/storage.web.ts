import type { TextStorage } from './storage';

/**
 * Browser version (computer and the online test version): the browser's own storage.
 * Works on any web host, with no special headers (ADR 0007).
 */
export const textStorage: TextStorage = {
  getItemAsync: async (key) => window.localStorage.getItem(key),
  setItemAsync: async (key, value) => window.localStorage.setItem(key, value),
  removeItemAsync: async (key) => window.localStorage.removeItem(key),
};
