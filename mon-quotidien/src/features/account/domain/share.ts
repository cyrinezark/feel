/**
 * Sharing the home (spec 030): up to 2 more people who live with you share the grocery list,
 * the pantry and the chores. Nothing else, and never health data.
 */

/** The values that go to the shared home instead of each person's account. */
export const SHARED_KEYS = ['food.pantry.v1', 'home.v1'] as const;
export type SharedKey = (typeof SHARED_KEYS)[number];

export const isSharedKey = (key: string): key is SharedKey => SHARED_KEYS.some((k) => k === key);

/** The person and up to 2 others. */
export const MAX_PEOPLE = 3;

/** Codes use 8 letters and digits without look-alikes (no 0/O, no 1/I). */
const CODE = /^[A-HJ-NP-Z2-9]{8}$/;

/** A code as typed (spaces, dashes, small letters) in the form the server knows, or null. */
export function normalizeCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, '');
  return CODE.test(code) ? code : null;
}

/** A code shown in two groups, easier to read out: "ABCD EFGH". */
export const showCode = (code: string): string => `${code.slice(0, 4)} ${code.slice(4)}`;

export interface ShareMember {
  name: string;
  me: boolean;
}

export interface ShareState {
  shareId: string | null;
  members: ShareMember[];
}

export const NO_SHARE: ShareState = { shareId: null, members: [] };

/** The others, in the order they joined: who the home is shared with. */
export const others = (state: ShareState): string[] =>
  state.members.filter((m) => !m.me).map((m) => m.name);

export const canInvite = (state: ShareState): boolean => state.members.length < MAX_PEOPLE;
