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
  /** True after opening a "reset your password" email: a new password must be chosen. */
  recovering: boolean;
}

let state: AccountState = { email: null, ready: !accountsConfigured, recovering: false };
const listeners = new Set<() => void>();

function setState(next: AccountState) {
  state = next;
  for (const listener of listeners) listener();
}

function setSession(session: Session | null, recovering = state.recovering) {
  setState({ email: session?.user.email ?? null, ready: true, recovering });
}

const warn = () => console.warn('Account sync failed; it will retry on the next change.');

/** Starts the account: restores the session, syncs, and pushes every later change. */
export function startAccount(): () => void {
  if (!accountsConfigured) return () => {};
  const { data } = supabase().auth.onAuthStateChange((event, session) => {
    setSession(session, event === 'PASSWORD_RECOVERY' ? true : state.recovering);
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

/** Where links in emails come back to: this web page, or the app itself. */
function backHere(): string | undefined {
  return Platform.OS === 'web' ? window.location.origin + window.location.pathname : undefined;
}

export type SignInResult = 'ok' | 'wrong' | 'unconfirmed' | 'failed';

/** Signs in with email and password. */
export async function signInWithPassword(email: string, password: string): Promise<SignInResult> {
  const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
  if (!error) return 'ok';
  if (error.code === 'email_not_confirmed') return 'unconfirmed';
  if (error.code === 'invalid_credentials' || error.status === 400) return 'wrong';
  return 'failed';
}

export type SignUpResult = 'signedIn' | 'confirm' | 'exists' | 'failed';

/** Creates an account. When email confirmation is on, a confirmation email is sent first. */
export async function signUp(email: string, password: string): Promise<SignUpResult> {
  const { data, error } = await supabase().auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: backHere() },
  });
  if (error) return error.code === 'user_already_exists' ? 'exists' : 'failed';
  // Supabase answers an existing address with a user that has no identity (so as not to leak it).
  if (data.user && data.user.identities?.length === 0) return 'exists';
  return data.session ? 'signedIn' : 'confirm';
}

/** Emails a link to choose a new password (also for accounts made with a link, without one). */
export async function sendPasswordReset(email: string): Promise<boolean> {
  const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: backHere(),
  });
  return !error;
}

/** Saves the new password after a reset link, and goes on to the app. */
export async function setNewPassword(password: string): Promise<boolean> {
  const { error } = await supabase().auth.updateUser({ password });
  if (!error) setState({ ...state, recovering: false });
  return !error;
}

export async function signOut(): Promise<void> {
  await supabase().auth.signOut();
}
