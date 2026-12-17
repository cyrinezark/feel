import { addDays, isIsoDate, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

/**
 * Health data read from the phone (spec 034): Apple Health on an iPhone, Health Connect on
 * Android. Watches (Apple Watch, Garmin, Withings, Oura, Fitbit, Samsung…) write there, so
 * reading it covers them. Pure: the data layer turns platform samples into these shapes.
 */

/** Local wall-clock time, "YYYY-MM-DDTHH:MM". */
export type LocalStamp = string;

export interface SleepSegment {
  start: LocalStamp;
  end: LocalStamp;
  /** False for "in bed" or "awake" segments. */
  asleep: boolean;
}

export interface Night {
  /** The morning the night ends on. */
  date: IsoDate;
  /** Minutes after midnight. */
  bed: number;
  wake: number;
  /** Minutes asleep (in bed when the source says nothing more precise). */
  asleep: number;
}

export interface Workout {
  date: IsoDate;
  minutes: number;
}

export interface HealthData {
  nights: Night[];
  steps: Record<IsoDate, number>;
  workouts: Workout[];
  /** First day of each period found. */
  periodStarts: IsoDate[];
  syncedAt: string | null;
}

export const EMPTY_HEALTH: HealthData = {
  nights: [],
  steps: {},
  workouts: [],
  periodStarts: [],
  syncedAt: null,
};

/** Days kept on the phone. */
export const KEEP_DAYS = 60;

const STAMP = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/;

/** Minutes since 2000-01-01 00:00, for comparing and subtracting stamps. */
function absolute(stamp: LocalStamp): number | null {
  const m = STAMP.exec(stamp);
  if (!m) return null;
  const [, date = '', hh = '0', mm = '0'] = m;
  if (!isIsoDate(date)) return null;
  const days = Math.round(
    (Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) -
      Date.UTC(2000, 0, 1)) /
      86_400_000,
  );
  return days * 1440 + Number(hh) * 60 + Number(mm);
}

const dateOf = (stamp: LocalStamp): IsoDate => stamp.slice(0, 10);
const clockOf = (stamp: LocalStamp): number =>
  Number(stamp.slice(11, 13)) * 60 + Number(stamp.slice(14, 16));

/** A break longer than this between segments starts a new night. */
const NEW_NIGHT_GAP = 3 * 60;
/** Shorter blocks are naps, not nights. */
const MIN_NIGHT = 2 * 60;

/**
 * Groups sleep segments into nights: segments closer than 3 h belong together. The night
 * is dated on the morning it ends. Naps under 2 h are left out.
 */
export function nightsFrom(segments: readonly SleepSegment[]): Night[] {
  const timed = segments
    .map((s) => ({ ...s, from: absolute(s.start), to: absolute(s.end) }))
    .filter(
      (s): s is SleepSegment & { from: number; to: number } =>
        s.from !== null && s.to !== null && s.to > s.from,
    )
    .sort((a, b) => a.from - b.from);
  const groups: (typeof timed)[] = [];
  for (const s of timed) {
    const last = groups[groups.length - 1];
    const lastEnd = last ? Math.max(...last.map((x) => x.to)) : null;
    if (last && lastEnd !== null && s.from - lastEnd <= NEW_NIGHT_GAP) last.push(s);
    else groups.push([s]);
  }
  const nights = groups.flatMap((g): Night[] => {
    const first = g[0];
    const end = g.reduce((a, b) => (b.to > a.to ? b : a));
    if (!first) return [];
    const span = end.to - first.from;
    if (span < MIN_NIGHT) return [];
    const asleepParts = g.filter((s) => s.asleep);
    // Minutes asleep, counting overlaps once (several sources can report the same night).
    const covered = new Set<number>();
    for (const s of asleepParts.length > 0 ? asleepParts : g)
      for (let m = s.from; m < s.to; m++) covered.add(m);
    return [
      {
        date: dateOf(end.end),
        bed: clockOf(first.start),
        wake: clockOf(end.end),
        asleep: covered.size,
      },
    ];
  });
  // One night per morning: keep the longest.
  const byDate = new Map<IsoDate, Night>();
  for (const n of nights) {
    const old = byDate.get(n.date);
    if (!old || n.asleep > old.asleep) byDate.set(n.date, n);
  }
  return [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** Last night: the night that ended this morning, or null. */
export function lastNight(nights: readonly Night[], today: IsoDate): Night | null {
  return nights.find((n) => n.date === today) ?? null;
}

/** Average minutes asleep over the nights of the last 7 mornings, or null with fewer than 3. */
export function weekAverage(nights: readonly Night[], today: IsoDate): number | null {
  const from = addDays(today, -6);
  const week = nights.filter((n) => n.date >= from && n.date <= today);
  if (week.length < 3) return null;
  return Math.round(week.reduce((s, n) => s + n.asleep, 0) / week.length);
}

/** Days with at least 15 minutes of workout: they count as trained in Gym. */
export function trainedDays(workouts: readonly Workout[]): IsoDate[] {
  const minutes = new Map<IsoDate, number>();
  for (const w of workouts) minutes.set(w.date, (minutes.get(w.date) ?? 0) + w.minutes);
  return [...minutes.entries()]
    .filter(([, m]) => m >= 15)
    .map(([d]) => d)
    .sort();
}

/** First days of periods: a flow day with no flow the day before. */
export function periodStarts(flowDays: readonly IsoDate[]): IsoDate[] {
  const days = new Set(flowDays.filter(isIsoDate));
  return [...days].filter((d) => !days.has(addDays(d, -1))).sort();
}

/** Steps per day, adding what each source reported for the same day. */
export function stepsByDay(
  samples: readonly { date: IsoDate; count: number }[],
): Record<IsoDate, number> {
  const out: Record<IsoDate, number> = {};
  for (const s of samples)
    if (isIsoDate(s.date) && s.count > 0) out[s.date] = Math.round((out[s.date] ?? 0) + s.count);
  return out;
}

/** Keeps the last KEEP_DAYS days of everything. */
export function trim(data: HealthData, today: IsoDate): HealthData {
  const from = addDays(today, -KEEP_DAYS);
  const steps: Record<IsoDate, number> = {};
  for (const [d, n] of Object.entries(data.steps)) if (d >= from) steps[d] = n;
  return {
    ...data,
    nights: data.nights.filter((n) => n.date >= from),
    steps,
    workouts: data.workouts.filter((w) => w.date >= from),
    periodStarts: data.periodStarts.filter((d) => d >= addDays(today, -400)),
  };
}

const minute = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 1440;
const count = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const date = (v: unknown): v is IsoDate => typeof v === 'string' && isIsoDate(v);

export function readHealthData(value: unknown): HealthData {
  if (!isRecord(value)) return EMPTY_HEALTH;
  const nights = (Array.isArray(value.nights) ? value.nights : []).flatMap((n): Night[] =>
    isRecord(n) && date(n.date) && minute(n.bed) && minute(n.wake) && count(n.asleep)
      ? [{ date: n.date, bed: n.bed, wake: n.wake, asleep: n.asleep }]
      : [],
  );
  const steps: Record<IsoDate, number> = {};
  if (isRecord(value.steps))
    for (const [d, n] of Object.entries(value.steps)) if (date(d) && count(n)) steps[d] = n;
  const workouts = (Array.isArray(value.workouts) ? value.workouts : []).flatMap((w): Workout[] =>
    isRecord(w) && date(w.date) && count(w.minutes) ? [{ date: w.date, minutes: w.minutes }] : [],
  );
  return {
    nights,
    steps,
    workouts,
    periodStarts: (Array.isArray(value.periodStarts) ? value.periodStarts : []).filter(date),
    syncedAt: typeof value.syncedAt === 'string' ? value.syncedAt : null,
  };
}
