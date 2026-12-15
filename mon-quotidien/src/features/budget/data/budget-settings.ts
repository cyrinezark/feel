import { isIsoDate, type IsoDate } from '@/lib/dates';
import type { Cents } from '@/lib/money';
import type { FixedCost } from '../domain';

/** An account whose balance is typed in by hand (until bank connection, spec 002). */
export interface ManualAccount {
  id: string;
  name: string;
  balance: Cents;
  /** Day the balance was last typed in. */
  asOf: IsoDate;
}

/** Everything the budget needs that is typed in on the Budget tab. */
export interface BudgetSettings {
  accounts: ManualAccount[];
  fixedCosts: FixedCost[];
  lastIncomeDate?: IsoDate;
}

export const EMPTY_SETTINGS: BudgetSettings = { accounts: [], fixedCosts: [] };

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCents(value: unknown): value is Cents {
  return typeof value === 'number' && Number.isInteger(value);
}

function readAccount(value: unknown): ManualAccount | null {
  if (!isRecord(value)) return null;
  const { id, name, balance, asOf } = value;
  if (typeof id !== 'string' || typeof name !== 'string') return null;
  if (!isCents(balance) || typeof asOf !== 'string' || !isIsoDate(asOf)) return null;
  return { id, name, balance, asOf };
}

function readFixedCost(value: unknown): FixedCost | null {
  if (!isRecord(value)) return null;
  const { id, name, amount, dayOfMonth } = value;
  if (typeof id !== 'string' || typeof name !== 'string' || !isCents(amount)) return null;
  if (!isCents(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) return null;
  return { id, name, amount, dayOfMonth };
}

function readList<T>(value: unknown, read: (item: unknown) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  return value.map(read).filter((item): item is T => item !== null);
}

/**
 * Reads saved settings defensively: anything damaged or from an older version is
 * dropped rather than crashing the app.
 */
export function parseBudgetSettings(json: string | null): BudgetSettings {
  if (json === null) return EMPTY_SETTINGS;
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return EMPTY_SETTINGS;
  }
  if (!isRecord(data)) return EMPTY_SETTINGS;
  const { lastIncomeDate } = data;
  return {
    accounts: readList(data.accounts, readAccount),
    fixedCosts: readList(data.fixedCosts, readFixedCost),
    ...(typeof lastIncomeDate === 'string' && isIsoDate(lastIncomeDate) ? { lastIncomeDate } : {}),
  };
}
