import type { IsoDate } from '@/lib/dates';
import { isIsoDate } from '@/lib/dates';
import { isRecord, type UnknownRecord } from '@/lib/guards';

/** Minutes after midnight (07:30 = 450). */
export type Minutes = number;

export const MODULES = ['sleep', 'food', 'cycle', 'gym', 'mind', 'meds', 'home', 'money'] as const;
export type ModuleId = (typeof MODULES)[number];

/** Parts that have a detailed mode; every part is light until the person asks for more. */
export const DETAILED_PARTS = ['food', 'gym', 'money'] as const;
export type DetailedPart = (typeof DETAILED_PARTS)[number];

/** Today on a phone: one part per screen on the wheel, or every part on one page. */
export const TODAY_VIEWS = ['wheel', 'list'] as const;
export type TodayView = (typeof TODAY_VIEWS)[number];

/** Hours of sleep the person needs (spec 033), 7 to 9. */
export const SLEEP_NEED = { min: 7 * 60, max: 9 * 60, usual: 8 * 60, step: 30 } as const;

export const PRONOUNS = ['she', 'he', 'they', 'other', 'name'] as const;
export type Pronouns = (typeof PRONOUNS)[number];

export const GENDERS = [
  'woman',
  'man',
  'nonBinary',
  'transWoman',
  'transMan',
  'describe',
  'notSaid',
] as const;
export type Gender = (typeof GENDERS)[number];

export const CYCLE_ANSWERS = ['yes', 'irregular', 'no', 'notSaid'] as const;
export type CycleAnswer = (typeof CYCLE_ANSWERS)[number];

export const HORMONES = ['no', 'testosterone', 'oestrogen', 'notSaid'] as const;
export type Hormones = (typeof HORMONES)[number];

/** Coffee: none, 1–2 a day, more. Alcohol: none, sometimes, often. */
export const HABIT_LEVELS = ['no', 'some', 'more'] as const;
export type HabitLevel = (typeof HABIT_LEVELS)[number];

export const MIND_PROFILES = [
  'adhd',
  'autism',
  'bpd',
  'anxiety',
  'depression',
  'addiction',
] as const;
export type MindProfile = (typeof MIND_PROFILES)[number];

/** Settings from the first-launch questions that follow the account (no health data). */
export interface Profile {
  /** True once the first-launch questions are finished (or skipped to the end). */
  done: boolean;
  name: string;
  pronouns: Pronouns | null;
  /** Usual wake-up. */
  wake: Minutes;
  /** Monday first. */
  workDays: boolean[];
  workFrom: Minutes;
  workTo: Minutes;
  modules: Record<ModuleId, boolean>;
  /** Parts shown in detailed mode (spec 033); the rest are light. */
  detailed: DetailedPart[];
  todayView: TodayView;
  /** Sleep the person needs, in minutes. */
  sleepNeed: Minutes;
}

/** Health answers: kept on the phone only, never sent to the account. */
export interface HealthProfile {
  gender: Gender | null;
  /** Gender in the person's own words, when "describe" is chosen. */
  genderText: string;
  cycle: CycleAnswer | null;
  /** Usual cycle length in days (20–45). */
  cycleLength: number;
  lastPeriod: IsoDate | null;
  hormones: Hormones | null;
  coffee: HabitLevel | null;
  alcohol: HabitLevel | null;
  mindProfiles: MindProfile[];
}

export const CYCLE_LENGTH = { min: 20, max: 45, usual: 28 } as const;

export const DEFAULT_PROFILE: Profile = {
  done: false,
  name: '',
  pronouns: null,
  wake: 7 * 60,
  workDays: [true, true, true, true, true, false, false],
  workFrom: 9 * 60,
  workTo: 17 * 60 + 30,
  modules: {
    sleep: true,
    food: true,
    cycle: true,
    gym: true,
    mind: true,
    meds: true,
    home: true,
    money: true,
  },
  detailed: [],
  todayView: 'wheel',
  sleepNeed: SLEEP_NEED.usual,
};

export const DEFAULT_HEALTH: HealthProfile = {
  gender: null,
  genderText: '',
  cycle: null,
  cycleLength: CYCLE_LENGTH.usual,
  lastPeriod: null,
  hormones: null,
  coffee: null,
  alcohol: null,
  mindProfiles: [],
};

// Reading saved values: every field is checked on its own, so one damaged field
// falls back to its default instead of losing all the answers.

function oneOf<T extends string>(list: readonly T[], value: unknown): T | null {
  return list.find((item) => item === value) ?? null;
}

const minutes = (value: unknown, fallback: Minutes): Minutes =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < 24 * 60
    ? value
    : fallback;

const text = (value: unknown, max = 60): string =>
  typeof value === 'string' ? value.slice(0, max) : '';

function readModules(value: unknown): Record<ModuleId, boolean> {
  const saved: UnknownRecord = isRecord(value) ? value : {};
  const modules = { ...DEFAULT_PROFILE.modules };
  for (const id of MODULES) {
    const on = saved[id];
    if (typeof on === 'boolean') modules[id] = on;
  }
  return modules;
}

export function readProfile(value: unknown): Profile {
  if (!isRecord(value)) return DEFAULT_PROFILE;
  const days = value.workDays;
  return {
    done: value.done === true,
    name: text(value.name).trim(),
    pronouns: oneOf(PRONOUNS, value.pronouns),
    wake: minutes(value.wake, DEFAULT_PROFILE.wake),
    workDays:
      Array.isArray(days) && days.length === 7 && days.every((d) => typeof d === 'boolean')
        ? days.map(Boolean)
        : DEFAULT_PROFILE.workDays,
    workFrom: minutes(value.workFrom, DEFAULT_PROFILE.workFrom),
    workTo: minutes(value.workTo, DEFAULT_PROFILE.workTo),
    modules: readModules(value.modules),
    detailed: Array.isArray(value.detailed)
      ? DETAILED_PARTS.filter((id) => Array.isArray(value.detailed) && value.detailed.includes(id))
      : [],
    todayView: oneOf(TODAY_VIEWS, value.todayView) ?? 'wheel',
    sleepNeed: readSleepNeed(value.sleepNeed),
  };
}

function readSleepNeed(value: unknown): Minutes {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= SLEEP_NEED.min &&
    value <= SLEEP_NEED.max
    ? value
    : SLEEP_NEED.usual;
}

/** Whether a part is in detailed mode. */
export function isDetailed(profile: Profile, id: DetailedPart): boolean {
  return profile.detailed.includes(id);
}

/** Switches a part between light and detailed. */
export function toggleDetailed(profile: Profile, id: DetailedPart): Profile {
  const detailed = profile.detailed.includes(id)
    ? profile.detailed.filter((d) => d !== id)
    : DETAILED_PARTS.filter((d) => d === id || profile.detailed.includes(d));
  return { ...profile, detailed };
}

/** Changes the sleep need by half hours, within 7 to 9 hours. */
export function stepSleepNeed(need: Minutes, steps: number): Minutes {
  return Math.min(SLEEP_NEED.max, Math.max(SLEEP_NEED.min, need + steps * SLEEP_NEED.step));
}

export function readHealth(value: unknown): HealthProfile {
  if (!isRecord(value)) return DEFAULT_HEALTH;
  const length = value.cycleLength;
  const last = value.lastPeriod;
  const profiles = value.mindProfiles;
  return {
    gender: oneOf(GENDERS, value.gender),
    genderText: text(value.genderText),
    cycle: oneOf(CYCLE_ANSWERS, value.cycle),
    cycleLength:
      typeof length === 'number' &&
      Number.isInteger(length) &&
      length >= CYCLE_LENGTH.min &&
      length <= CYCLE_LENGTH.max
        ? length
        : CYCLE_LENGTH.usual,
    lastPeriod: typeof last === 'string' && isIsoDate(last) ? last : null,
    hormones: oneOf(HORMONES, value.hormones),
    coffee: oneOf(HABIT_LEVELS, value.coffee),
    alcohol: oneOf(HABIT_LEVELS, value.alcohol),
    mindProfiles: Array.isArray(profiles) ? MIND_PROFILES.filter((p) => profiles.includes(p)) : [],
  };
}

/** True when the person said they have a cycle (regular or not). Never guessed from gender. */
export function hasCycle(health: HealthProfile): boolean {
  return health.cycle === 'yes' || health.cycle === 'irregular';
}

/**
 * Which modules can be offered: the cycle only to people who said they have one,
 * or who have not answered yet.
 */
export function offeredModules(health: HealthProfile): ModuleId[] {
  return MODULES.filter((id) => id !== 'cycle' || health.cycle === null || hasCycle(health));
}

/** Whether a module is on: turned on, and offered. */
export function moduleOn(profile: Profile, health: HealthProfile, id: ModuleId): boolean {
  return profile.modules[id] && offeredModules(health).includes(id);
}

/** Clamps a cycle length to what can be set. */
export function clampCycleLength(days: number): number {
  return Math.min(CYCLE_LENGTH.max, Math.max(CYCLE_LENGTH.min, Math.round(days)));
}

/** Moves a time by a step, staying within the day (wraps round midnight). */
export function shiftMinutes(value: Minutes, step: number): Minutes {
  return (((value + step) % (24 * 60)) + 24 * 60) % (24 * 60);
}

/** What the hormone and cycle answers change, as a key for the explaining sentence. */
export type AdaptNote = 'testosterone' | 'oestrogen' | 'noCycle' | 'neutral' | 'default';

export function adaptNote(
  profile: Pick<HealthProfile, 'gender' | 'cycle' | 'hormones'>,
): AdaptNote {
  if (profile.hormones === 'testosterone') return 'testosterone';
  if (profile.hormones === 'oestrogen') return 'oestrogen';
  if (profile.cycle === 'no') return 'noCycle';
  if (
    profile.gender === 'nonBinary' ||
    profile.gender === 'transMan' ||
    profile.gender === 'transWoman'
  ) {
    return 'neutral';
  }
  return 'default';
}
