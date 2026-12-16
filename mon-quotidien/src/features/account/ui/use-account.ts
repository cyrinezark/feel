import type { Session } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { onAnyLocalChange } from '@/lib/kv-store';

import { accountsConfigured, supabase, supabaseCloud } from '../data/supabase';
import { pushOne, syncAll } from '../data/sync';

export interface AccountState {
  /** Email of the signed-in person, or null. */
  email: string | null;
  /** True once we know whether someone is signed in. */
  ready: boolean;
}

let state: AccountState = { email: null, ready: !accountsConfigured };
const listeners = new Set<() => void>();

function setSession(session: Session | null) {
  state = { email: session?.user.email ?? null, ready: true };
  for (const listener of listeners) listener();
}

const warn = () => console.warn('Account sync failed; it will retry on the next change.');

/** Starts the account: restores the session, syncs, and pushes every later change. */
export function startAccount(): () => void {
  if (!accountsConfigured) return () => {};
  const { data } = supabase().auth.onAuthStateChange((event, session) => {
    setSession(session);
    if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
      syncAll(supabaseCloud).catch(warn);
    }
  });
  const stopPushing = onAnyLocalChange((key) => {
    if (state.email) pushOne(supabaseCloud, key).catch(warn);
  });
  return () => {
    data.subscription.unsubscribe();
    stopPushing();
  };
}

export function useAccount(): AccountState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}

/** Emails a sign-in link. Signs in an existing account, or creates it the first time. */
export async function sendSignInEmail(email: string): Promise<boolean> {
  const redirect =
    Platform.OS === 'web' ? window.location.origin + window.location.pathname : undefined;
  const { error } = await supabase().auth.signInWithOtp({
    email: email.trim(),
    options: { emailRedirectTo: redirect },
  });
  return !error;
}

/** Signs in with the code from the email (when the link opens in another browser). */
export async function signInWithCode(email: string, code: string): Promise<boolean> {
  const { error } = await supabase().auth.verifyOtp({
    email: email.trim(),
    token: code.replace(/\s/g, ''),
    type: 'email',
  });
  return !error;
}

export async function signOut(): Promise<void> {
  await supabase().auth.signOut();
}
