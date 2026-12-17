import type { Cents } from '@/lib/money';
import { isRecord } from '@/lib/guards';

/**
 * One optional savings goal (spec 033, "money goals" merged into Money): a name and a target,
 * filled by a bank account's balance when one is picked, or by an amount typed by hand.
 */
export interface SavingsGoal {
  name: string;
  target: Cents;
  /** A linked account whose balance counts as saved, or null to type it by hand. */
  accountUid: string | null;
  /** Saved so far, when typed by hand. */
  saved: Cents;
}

const MAX = 100_000_000_00;
const whole = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX;

/** What counts as saved: the picked account's balance if known, else the amount typed. */
export function savedSoFar(goal: SavingsGoal, balances: Readonly<Record<string, number>>): Cents {
  if (goal.accountUid !== null) {
    const balance = balances[goal.accountUid];
    if (typeof balance === 'number') return Math.max(0, balance);
  }
  return goal.saved;
}

/** Share of the target reached, 0–1. */
export function goalShare(goal: SavingsGoal, balances: Readonly<Record<string, number>>): number {
  if (goal.target <= 0) return 0;
  return Math.min(1, savedSoFar(goal, balances) / goal.target);
}

/** A goal from the form, or null when it is not usable (no name, no target). */
export function makeGoal(input: {
  name: string;
  target: Cents | null;
  accountUid: string | null;
  saved: Cents | null;
}): SavingsGoal | null {
  const name = input.name.trim().slice(0, 40);
  if (!name || input.target === null || input.target <= 0 || input.target > MAX) return null;
  return {
    name,
    target: input.target,
    accountUid: input.accountUid,
    saved: input.saved !== null && whole(input.saved) ? input.saved : 0,
  };
}

export function readGoal(value: unknown): SavingsGoal | null {
  if (!isRecord(value) || typeof value.name !== 'string' || !whole(value.target)) return null;
  return makeGoal({
    name: value.name,
    target: value.target,
    accountUid: typeof value.accountUid === 'string' ? value.accountUid : null,
    saved: whole(value.saved) ? value.saved : 0,
  });
}
