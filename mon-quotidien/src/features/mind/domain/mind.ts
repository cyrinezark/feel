import { addDays, isIsoDate, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

/**
 * Mind (spec 007): moments (anxiety, crisis, crying…), how strong, what helped, and DBT skills
 * to try. General well-being tools, never a diagnosis. Pure.
 */

export const MOMENT_KINDS = [
  'anxiety',
  'crisis',
  'crying',
  'conflict',
  'anger',
  'empty',
  'overwhelm',
  'good',
] as const;
export type MomentKind = (typeof MOMENT_KINDS)[number];

export const SKILLS = [
  'tipp',
  'stop',
  'breathing',
  'selfSoothe',
  'opposite',
  'accepts',
  'checkFacts',
  'dearMan',
  'radical',
  'wiseMind',
] as const;
export type Skill = (typeof SKILLS)[number];

export interface Moment {
  id: string;
  date: IsoDate;
  /** Minutes since midnight. */
  minute: number;
  kinds: MomentKind[];
  /** 1 (light) to 10 (strongest). */
  level: number;
  note: string;
  helped: Skill[];
}

export interface MindData {
  moments: Moment[];
}

export const EMPTY_MIND: MindData = { moments: [] };

const KEEP_DAYS = 365;

/** Strong moments: help lines come first. */
export const STRONG_LEVEL = 8;

export function addMoment(
  data: MindData,
  input: Omit<Moment, 'level' | 'note'> & { level: number; note: string },
): MindData {
  if (input.kinds.length === 0) return data;
  const oldest = addDays(input.date, -KEEP_DAYS);
  const moment: Moment = {
    ...input,
    level: Math.min(10, Math.max(1, Math.round(input.level))),
    minute: Math.min(1439, Math.max(0, Math.round(input.minute))),
    note: input.note.trim().slice(0, 500),
    kinds: [...new Set(input.kinds)],
    helped: [...new Set(input.helped)],
  };
  return { moments: [...data.moments.filter((m) => m.date >= oldest), moment] };
}

export function removeMoment(data: MindData, id: string): MindData {
  return { moments: data.moments.filter((m) => m.id !== id) };
}

export function setHelped(data: MindData, id: string, helped: Skill[]): MindData {
  return {
    moments: data.moments.map((m) => (m.id === id ? { ...m, helped: [...new Set(helped)] } : m)),
  };
}

/** Help lines first: any crisis, or a moment at 8/10 or more. */
export function needsHelpLines(moment: Pick<Moment, 'kinds' | 'level'>): boolean {
  return moment.kinds.includes('crisis') || moment.level >= STRONG_LEVEL;
}

/**
 * Skills to try now, best first. Very strong emotions first need the body calmed (TIPP, STOP,
 * breathing); then skills that fit what happened. Skills that helped before at a similar
 * moment come first among those.
 */
export function suggestSkills(
  kinds: readonly MomentKind[],
  level: number,
  history: readonly Moment[] = [],
): Skill[] {
  const picks: Skill[] = [];
  const add = (...skills: Skill[]) => picks.push(...skills);
  if (level >= 7 || kinds.includes('crisis')) add('tipp', 'stop', 'breathing');
  for (const kind of kinds) {
    if (kind === 'anxiety') add('breathing', 'checkFacts', 'selfSoothe');
    if (kind === 'crying') add('selfSoothe', 'radical', 'opposite');
    if (kind === 'conflict') add('stop', 'dearMan', 'checkFacts');
    if (kind === 'anger') add('stop', 'opposite', 'tipp');
    if (kind === 'empty') add('accepts', 'opposite', 'selfSoothe');
    if (kind === 'overwhelm') add('breathing', 'wiseMind', 'accepts');
    if (kind === 'crisis') add('accepts', 'radical');
    if (kind === 'good') add('wiseMind');
  }
  if (picks.length === 0) add('breathing', 'wiseMind');
  const unique = [...new Set(picks)];
  const helped = new Map<Skill, number>();
  for (const m of history) {
    if (!m.kinds.some((k) => kinds.includes(k))) continue;
    for (const s of m.helped) helped.set(s, (helped.get(s) ?? 0) + 1);
  }
  return unique
    .map((skill, i) => ({ skill, i, score: helped.get(skill) ?? 0 }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.skill);
}

export function momentsOn(data: MindData, date: IsoDate): Moment[] {
  return data.moments.filter((m) => m.date === date).sort((a, b) => a.minute - b.minute);
}

export interface DaySummary {
  count: number;
  strongest: Moment | null;
}

export function summarize(moments: readonly Moment[]): DaySummary {
  const strongest = moments.reduce<Moment | null>(
    (s, m) => (!s || m.level > s.level ? m : s),
    null,
  );
  return { count: moments.length, strongest };
}

/** Strongest level of each of the last 7 days, oldest first (0 = nothing logged). */
export function weekLevels(data: MindData, today: IsoDate): { date: IsoDate; level: number }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const level = Math.max(
      0,
      ...data.moments
        .filter((m) => m.date === date && !m.kinds.includes('good'))
        .map((m) => m.level),
    );
    return { date, level };
  });
}

/**
 * Days in a row, ending today or yesterday, with a crisis logged. From 3, a calm card suggests
 * talking to someone (a doctor, a therapist) — never an alarm.
 */
export function crisisDaysInARow(data: MindData, today: IsoDate): number {
  const days = new Set(data.moments.filter((m) => m.kinds.includes('crisis')).map((m) => m.date));
  let day = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** Skills that helped most in the last 30 days. */
export function helpedMost(
  data: MindData,
  today: IsoDate,
  limit = 3,
): { skill: Skill; times: number }[] {
  const from = addDays(today, -29);
  const counts = new Map<Skill, number>();
  for (const m of data.moments) {
    if (m.date < from) continue;
    for (const s of m.helped) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([skill, times]) => ({ skill, times }))
    .sort((a, b) => b.times - a.times || SKILLS.indexOf(a.skill) - SKILLS.indexOf(b.skill))
    .slice(0, limit);
}

// ---- reading what was saved ----

const isKind = (v: unknown): v is MomentKind =>
  typeof v === 'string' && MOMENT_KINDS.some((k) => k === v);
const isSkill = (v: unknown): v is Skill => typeof v === 'string' && SKILLS.some((s) => s === v);

export function readMind(value: unknown): MindData {
  if (!isRecord(value) || !Array.isArray(value.moments)) return EMPTY_MIND;
  return {
    moments: value.moments.flatMap((m): Moment[] => {
      if (
        !isRecord(m) ||
        typeof m.id !== 'string' ||
        typeof m.date !== 'string' ||
        !isIsoDate(m.date)
      )
        return [];
      if (typeof m.level !== 'number' || typeof m.minute !== 'number' || !Array.isArray(m.kinds))
        return [];
      const kinds = m.kinds.filter(isKind);
      if (kinds.length === 0) return [];
      return [
        {
          id: m.id,
          date: m.date,
          minute: m.minute,
          kinds,
          level: Math.min(10, Math.max(1, m.level)),
          note: typeof m.note === 'string' ? m.note : '',
          helped: Array.isArray(m.helped) ? m.helped.filter(isSkill) : [],
        },
      ];
    }),
  };
}
