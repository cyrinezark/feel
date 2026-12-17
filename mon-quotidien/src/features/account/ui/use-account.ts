import type { Session } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { onAnyLocalChange } from '@/lib/kv-store';

import { failuresStore } from '../data/failures-store';
import { normalizeEmail, passwordOk, recordFailure, waitBeforeNextTry } from '../domain';

import { shareApi, type InviteResult, type JoinResult } from '../data/share-api';
import { shareStore } from '../data/share-store';
import { adoptShared, pullShared, pushChange, syncEverything } from '../data/share-sync';
import { accountsConfigured, supabase, supabaseCloud } from '../data/supabase';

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

// Live updates from the shared home (spec 030), following whichever home this account is in.
let watching: { id: string; stop: () => void } | null = null;
function watchShare() {
  const id = shareStore.getSnapshot().value.shareId;
  if (watching?.id === id) return;
  watching?.stop();
  watching = id
    ? { id, stop: shareApi.watch(id, () => void pullShared(shareApi).catch(warn)) }
    : null;
}

/** Brings the account and the shared home up to date, then listens to the home. */
export async function syncAccountNow(): Promise<void> {
  await syncEverything(shareApi, supabaseCloud);
  watchShare();
}

/** Starts the account: restores the session, syncs, and pushes every later change. */
export function startAccount(): () => void {
  if (!accountsConfigured) return () => {};
  const { data } = supabase().auth.onAuthStateChange((event, session) => {
    setSession(session, event === 'PASSWORD_RECOVERY' ? true : state.recovering);
    if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
      syncAccountNow().catch(warn);
    }
    if (event === 'SIGNED_OUT') {
      void shareStore.update(() => ({ shareId: null, members: [] }));
      watching?.stop();
      watching = null;
    }
  });
  const stopPushing = onAnyLocalChange((key) => {
    if (state.email) pushChange(shareApi, supabaseCloud, key).catch(warn);
  });
  return () => {
    data.subscription.unsubscribe();
    stopPushing();
    watching?.stop();
    watching = null;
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

export type SignInResult = 'ok' | 'wrong' | 'unconfirmed' | 'failed' | 'wait';

/** Milliseconds this device must still wait before trying a password again. */
export async function signInWait(now = Date.now()): Promise<number> {
  await failuresStore.load();
  return waitBeforeNextTry(failuresStore.getSnapshot().value, now);
}

/**
 * Signs in with email and password. After 5 wrong passwords in a row this device waits
 * (30 s, then longer); the server has its own limits on top.
 */
export async function signInWithPassword(email: string, password: string): Promise<SignInResult> {
  if ((await signInWait()) > 0) return 'wait';
  const { error } = await supabase().auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  });
  if (!error) {
    await failuresStore.update(() => []);
    return 'ok';
  }
  if (error.code === 'email_not_confirmed') return 'unconfirmed';
  if (error.code === 'invalid_credentials' || error.status === 400) {
    await failuresStore.update((list) => recordFailure(list, Date.now()));
    return 'wrong';
  }
  return 'failed';
}

export type SignUpResult = 'signedIn' | 'sent' | 'weak' | 'failed';

/**
 * Creates an account. A weak password is refused here before anything is sent. Whether the
 * email already has an account is never told (that would let anyone test addresses):
 * both cases answer "a link is on its way".
 */
export async function signUp(email: string, password: string): Promise<SignUpResult> {
  const address = normalizeEmail(email);
  if (!passwordOk(password, address)) return 'weak';
  const { data, error } = await supabase().auth.signUp({
    email: address,
    password,
    options: { emailRedirectTo: backHere() },
  });
  if (error) return error.code === 'user_already_exists' ? 'sent' : 'failed';
  return data.session ? 'signedIn' : 'sent';
}

/** Emails a link to choose a new password (also for accounts made with a link, without one). */
export async function sendPasswordReset(email: string): Promise<boolean> {
  const { error } = await supabase().auth.resetPasswordForEmail(normalizeEmail(email), {
    redirectTo: backHere(),
  });
  return !error;
}

/** Saves the new password after a reset link, and goes on to the app. */
export async function setNewPassword(password: string): Promise<'ok' | 'weak' | 'failed'> {
  if (!passwordOk(password, state.email ?? '')) return 'weak';
  const { error } = await supabase().auth.updateUser({ password });
  if (error) return 'failed';
  setState({ ...state, recovering: false });
  return 'ok';
}

/** Changes the password from Me: the current one is checked first. */
export async function changePassword(
  current: string,
  next: string,
): Promise<'ok' | 'wrongCurrent' | 'weak' | 'wait' | 'failed'> {
  const email = state.email;
  if (!email) return 'failed';
  if (!passwordOk(next, email)) return 'weak';
  const check = await signInWithPassword(email, current);
  if (check === 'wrong') return 'wrongCurrent';
  if (check === 'wait') return 'wait';
  if (check !== 'ok') return 'failed';
  const { error } = await supabase().auth.updateUser({ password: next });
  return error ? 'failed' : 'ok';
}

export async function signOut(): Promise<void> {
  await supabase().auth.signOut();
}

/** Ends every session of this account (phone, computer…), this one too. */
export async function signOutEverywhere(): Promise<boolean> {
  const { error } = await supabase().auth.signOut({ scope: 'global' });
  return !error;
}

/** Deletes the account and everything saved in it on the server (supabase/migrations). */
export async function deleteAccount(): Promise<boolean> {
  const { error } = await supabase().rpc('delete_my_account');
  if (error) return false;
  await supabase().auth.signOut({ scope: 'local' });
  return true;
}

/** Starts a shared home if needed and makes a code for someone to join (spec 030). */
export async function inviteToShare(myName: string): Promise<InviteResult> {
  const result = await shareApi.invite(myName);
  if ('code' in result) await syncAccountNow();
  return result;
}

/** Joins with a code: the home's lists replace this phone's (spec 030). */
export async function joinShare(code: string, myName: string): Promise<JoinResult> {
  const result = await shareApi.join(code, myName);
  if (result !== 'ok') return result;
  const state = await shareApi.load();
  await shareStore.update(() => state);
  if (state.shareId) await adoptShared(shareApi, state.shareId);
  await syncAccountNow();
  return 'ok';
}

/** Leaves the shared home; the lists stay on this phone and go back to the own account. */
export async function leaveShare(): Promise<boolean> {
  if (!(await shareApi.leave())) return false;
  await shareStore.update(() => ({ shareId: null, members: [] }));
  await syncAccountNow();
  return true;
}
