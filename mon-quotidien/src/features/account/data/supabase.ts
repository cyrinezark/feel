import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { textStorage } from '@/lib/storage';

import type { Cloud, CloudRow } from './sync';

// Public values (safe in the app: every table is protected by row-level security).
// Set in .env locally and in GitHub → Settings → Secrets and variables → Variables.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

/** False until the project's URL and publishable key are set: accounts stay hidden. */
export const accountsConfigured = url.length > 0 && key.length > 0;

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  client ??= createClient(url, key, {
    auth: {
      storage: {
        getItem: (k) => textStorage.getItemAsync(k),
        setItem: (k, v) => textStorage.setItemAsync(k, v),
        removeItem: (k) => textStorage.removeItemAsync(k),
      },
      autoRefreshToken: true,
      persistSession: true,
      // The sign-in link opens the web app with the session in the address. A return from the
      // bank (it carries `state`) is not a sign-in, even when it has an error_description.
      detectSessionInUrl:
        Platform.OS === 'web'
          ? (url, params) =>
              !url.searchParams.has('state') &&
              Boolean(params.access_token || params.error_description)
          : false,
    },
  });
  return client;
}

/** The signed-in person's values in the `user_data` table (see supabase/migrations). */
export const supabaseCloud: Cloud = {
  async fetchAll() {
    const { data, error } = await supabase().from('user_data').select('key, value, updated_at');
    if (error) throw new Error('Could not read the account.');
    return (data ?? []).map((row): CloudRow => ({
      key: String(row.key),
      json: JSON.stringify(row.value),
      updatedAt: new Date(String(row.updated_at)).toISOString(),
    }));
  },
  async upsert(rows) {
    const { error } = await supabase()
      .from('user_data')
      .upsert(
        rows.map((r) => ({ key: r.key, value: JSON.parse(r.json), updated_at: r.updatedAt })),
      );
    if (error) throw new Error('Could not save to the account.');
  },
};
