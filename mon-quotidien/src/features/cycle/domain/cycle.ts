import { addDays, daysBetween, type IsoDate } from '@/lib/dates';

export type Phase = 'period' | 'follicular' | 'ovulation' | 'luteal';
export const PHASES: readonly Phase[] = ['period', 'follicular', 'ovulation', 'luteal'];

/** First and last day of each phase in a cycle of this length (a phase can be empty). */
export function phaseDays(length: number): Record<Phase, [number, number]> {
  // Ovulation comes about 14 days before the next period, whatever the cycle length.
  const ovulation = length - 14;
  return {
    period: [1, 5],
    follicular: [6, ovulation - 2],
    ovulation: [ovulation - 1, ovulation + 1],
    luteal: [ovulation + 2, length],
  };
}

export function phaseOf(day: number, length: number): Phase {
  const days = phaseDays(length);
  return PHASES.find((p) => day >= days[p][0] && day <= days[p][1]) ?? 'luteal';
}

export interface CycleToday {
  /** Day of the cycle, from 1. */
  day: number;
  phase: Phase;
  /** Days until the next period is expected (0 = expected today). */
  untilPeriod: number;
  /** True when the expected period is late (the day is past the usual length). */
  late: boolean;
}

/**
 * Where today falls, from the last period start and the usual length. A late period keeps
 * counting days rather than starting a new cycle on its own. Null before the start date.
 */
export function cycleToday(lastPeriod: IsoDate, length: number, today: IsoDate): CycleToday | null {
  const since = daysBetween(lastPeriod, today);
  if (since < 0) return null;
  const day = since + 1;
  const late = day > length;
  return {
    day,
    phase: late ? 'luteal' : phaseOf(day, length),
    untilPeriod: Math.max(0, length - day + 1),
    late,
  };
}

/**
 * Learns the length from logged starts: the average gap between the last starts (up to 6
 * cycles), ignoring gaps that cannot be one cycle. Null with fewer than two starts.
 */
export function learnedLength(starts: readonly IsoDate[]): number | null {
  const sorted = [...new Set(starts)].sort();
  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1];
    const b = sorted[i];
    if (a !== undefined && b !== undefined) gaps.push(daysBetween(a, b));
  }
  const usable = gaps.filter((g) => g >= 18 && g <= 60).slice(-6);
  if (usable.length === 0) return null;
  return Math.round(usable.reduce((sum, g) => sum + g, 0) / usable.length);
}

/** Past cycles from logged starts, newest first: start date and length in days. */
export function pastCycles(starts: readonly IsoDate[]): { start: IsoDate; length: number }[] {
  const sorted = [...new Set(starts)].sort();
  const cycles: { start: IsoDate; length: number }[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1];
    const b = sorted[i];
    if (a !== undefined && b !== undefined) cycles.push({ start: a, length: daysBetween(a, b) });
  }
  return cycles.reverse();
}

/** Adds a period start (once), keeping at most the last 24. */
export function addStart(starts: readonly IsoDate[], date: IsoDate): IsoDate[] {
  return [...new Set([...starts, date])].sort().slice(-24);
}

/** The next expected start. */
export function nextPeriod(lastPeriod: IsoDate, length: number): IsoDate {
  return addDays(lastPeriod, length);
}

export const SYMPTOMS = [
  'cramps',
  'headache',
  'tired',
  'bloated',
  'lowMood',
  'spotting',
  'acne',
  'cravings',
] as const;
export type Symptom = (typeof SYMPTOMS)[number];

/** Symptoms noted per day. */
export type SymptomLog = Record<IsoDate, Symptom[]>;

export function readSymptomLog(value: unknown): SymptomLog {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  const log: SymptomLog = {};
  for (const [date, list] of Object.entries(value)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Array.isArray(list)) continue;
    log[date] = SYMPTOMS.filter((s) => list.includes(s));
  }
  return log;
}

/** Notes or un-notes a symptom for a day; keeps the last 400 days. */
export function toggleSymptom(log: SymptomLog, date: IsoDate, symptom: Symptom): SymptomLog {
  const today = log[date] ?? [];
  const next = today.includes(symptom) ? today.filter((s) => s !== symptom) : [...today, symptom];
  const kept = Object.entries({ ...log, [date]: next })
    .filter(([, list]) => list.length > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-400);
  return Object.fromEntries(kept);
}

export function readStarts(value: unknown): IsoDate[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort()
    .slice(-24);
}
