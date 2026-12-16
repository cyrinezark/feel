import { addDays, daysBetween, isIsoDate, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

/** Home chores that come back every N days (spec 017). Pure: today is always passed in. */

export type ChoreIcon =
  'shirt' | 'moon' | 'bin' | 'leaf' | 'home' | 'bowl' | 'basket' | 'drop' | 'sparkle';

export interface Chore {
  id: string;
  name: string;
  icon: ChoreIcon;
  /** Comes back every this many days (1 = every day). */
  everyDays: number;
  /** Last time it was done, or null if never. */
  lastDone: IsoDate | null;
  /** "Later": not shown as due before this day. */
  snoozedUntil: IsoDate | null;
  created: IsoDate;
}

export interface HomeData {
  chores: Chore[];
  /** Every day a chore was done, one entry per chore done (kept 60 days). */
  log: { choreId: string; date: IsoDate }[];
}

export const EMPTY_HOME: HomeData = { chores: [], log: [] };

/** At most this many chores planned on one day (daily ones not counted). */
export const MAX_PER_DAY = 2;

export const OFTEN_CHOICES = [1, 3, 4, 7, 14, 30] as const;

const ICON_WORDS: [ChoreIcon, string[]][] = [
  [
    'shirt',
    ['laundry', 'lessive', 'linge', 'clothes', 'towels', 'serviettes', 'iron', 'repassage'],
  ],
  ['moon', ['sheets', 'draps', 'bed', 'lit']],
  ['bin', ['bin', 'bins', 'trash', 'poubelle', 'poubelles', 'recycling']],
  ['leaf', ['plants', 'plantes', 'water the', 'arroser', 'garden']],
  ['bowl', ['dishes', 'vaisselle', 'kitchen', 'cuisine', 'oven', 'four']],
  ['basket', ['fridge', 'frigo', 'shopping', 'courses', 'groceries']],
  [
    'drop',
    ['bathroom', 'salle de bain', 'toilet', 'toilettes', 'shower', 'douche', 'mop', 'serpillière'],
  ],
  ['sparkle', ['dust', 'poussière', 'vacuum', 'aspirateur', 'windows', 'vitres']],
];

/** A picture for a chore from its name; a little house when nothing matches. */
export function iconFor(name: string): ChoreIcon {
  const text = name.toLocaleLowerCase('fr');
  for (const [icon, words] of ICON_WORDS) {
    if (words.some((w) => text.includes(w))) return icon;
  }
  return 'home';
}

/** When the chore is next due (a never-done chore is due from the day it was added). */
export function dueDate(chore: Chore): IsoDate {
  const due = chore.lastDone ? addDays(chore.lastDone, chore.everyDays) : chore.created;
  return chore.snoozedUntil && chore.snoozedUntil > due ? chore.snoozedUntil : due;
}

/** Chores due today or before, the longest waiting first. */
export function dueToday(chores: readonly Chore[], today: IsoDate): Chore[] {
  return chores
    .filter((c) => dueDate(c) <= today)
    .sort((a, b) => dueDate(a).localeCompare(dueDate(b)) || a.name.localeCompare(b.name));
}

/** How far into its interval the chore is: 0 just done, 1 due (never above 1). */
export function progress(chore: Chore, today: IsoDate): number {
  if (!chore.lastDone) return 1;
  return Math.min(1, Math.max(0, daysBetween(chore.lastDone, today) / chore.everyDays));
}

export function markDone(data: HomeData, id: string, today: IsoDate): HomeData {
  const oldest = addDays(today, -60);
  return {
    chores: data.chores.map((c) =>
      c.id === id ? { ...c, lastDone: today, snoozedUntil: null } : c,
    ),
    log: [...data.log.filter((l) => l.date >= oldest), { choreId: id, date: today }],
  };
}

/** "Later": the chore comes back tomorrow, without any mark. */
export function snooze(data: HomeData, id: string, today: IsoDate): HomeData {
  return {
    ...data,
    chores: data.chores.map((c) => (c.id === id ? { ...c, snoozedUntil: addDays(today, 1) } : c)),
  };
}

export function addChore(
  data: HomeData,
  input: { id: string; name: string; everyDays: number },
  today: IsoDate,
): HomeData {
  const name = input.name.trim().slice(0, 60);
  if (!name) return data;
  const everyDays = Math.min(365, Math.max(1, Math.round(input.everyDays)));
  return {
    ...data,
    chores: [
      ...data.chores,
      {
        id: input.id,
        name,
        icon: iconFor(name),
        everyDays,
        lastDone: null,
        snoozedUntil: null,
        created: today,
      },
    ],
  };
}

export function removeChore(data: HomeData, id: string): HomeData {
  return {
    chores: data.chores.filter((c) => c.id !== id),
    log: data.log.filter((l) => l.choreId !== id),
  };
}

/** Chores done in the 7 days ending today. */
export function doneThisWeek(data: HomeData, today: IsoDate): number {
  const from = addDays(today, -6);
  return data.log.filter((l) => l.date >= from && l.date <= today).length;
}

/** Days in a row a chore was done, ending today (or yesterday if not done yet today). */
export function streak(data: HomeData, id: string, today: IsoDate): number {
  const days = new Set(data.log.filter((l) => l.choreId === id).map((l) => l.date));
  let day = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

export interface PlanDay {
  date: IsoDate;
  chores: Chore[];
}

/**
 * The next 7 days. Each chore (not the daily ones) lands on its due day; a chore already late
 * lands today. A day never gets more than MAX_PER_DAY: the rest slides to the next free day,
 * so nothing ever piles up or turns red.
 */
export function planWeek(chores: readonly Chore[], today: IsoDate): PlanDay[] {
  const days: PlanDay[] = Array.from({ length: 7 }, (_, i) => ({
    date: addDays(today, i),
    chores: [],
  }));
  const visits: { chore: Chore; date: IsoDate }[] = [];
  for (const chore of chores) {
    if (chore.everyDays <= 1) continue;
    let date = dueDate(chore) < today ? today : dueDate(chore);
    while (daysBetween(today, date) < 7) {
      visits.push({ chore, date });
      date = addDays(date, chore.everyDays);
    }
  }
  visits.sort((a, b) => a.date.localeCompare(b.date) || a.chore.everyDays - b.chore.everyDays);
  for (const visit of visits) {
    const start = daysBetween(today, visit.date);
    const free = days
      .slice(start)
      .find((d) => d.chores.length < MAX_PER_DAY && !d.chores.includes(visit.chore));
    free?.chores.push(visit.chore);
  }
  return days;
}

/** The next planned chore after today, for the summary. */
export function nextUp(chores: readonly Chore[], today: IsoDate): PlanDay | null {
  const later = planWeek(chores, today).slice(1);
  return later.find((d) => d.chores.length > 0) ?? null;
}

// ---- reading what was saved ----

const ICONS: readonly ChoreIcon[] = [
  'shirt',
  'moon',
  'bin',
  'leaf',
  'home',
  'bowl',
  'basket',
  'drop',
  'sparkle',
];
const isIcon = (v: unknown): v is ChoreIcon => typeof v === 'string' && ICONS.some((i) => i === v);
const date = (v: unknown): IsoDate | null => (typeof v === 'string' && isIsoDate(v) ? v : null);

function readChore(v: unknown): Chore | null {
  if (!isRecord(v) || typeof v.id !== 'string' || typeof v.name !== 'string') return null;
  const created = date(v.created);
  if (
    !created ||
    typeof v.everyDays !== 'number' ||
    !Number.isInteger(v.everyDays) ||
    v.everyDays < 1
  )
    return null;
  return {
    id: v.id,
    name: v.name,
    icon: isIcon(v.icon) ? v.icon : iconFor(v.name),
    everyDays: v.everyDays,
    lastDone: date(v.lastDone),
    snoozedUntil: date(v.snoozedUntil),
    created,
  };
}

export function readHome(value: unknown): HomeData {
  if (!isRecord(value)) return EMPTY_HOME;
  const chores = Array.isArray(value.chores) ? value.chores.map(readChore) : [];
  const log = Array.isArray(value.log) ? value.log : [];
  return {
    chores: chores.filter((c): c is Chore => c !== null),
    log: log.flatMap((l) => {
      if (!isRecord(l) || typeof l.choreId !== 'string') return [];
      const d = date(l.date);
      return d ? [{ choreId: l.choreId, date: d }] : [];
    }),
  };
}
