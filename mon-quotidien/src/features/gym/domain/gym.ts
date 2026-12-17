import { addDays, weekdayOf, type IsoDate } from '@/lib/dates';
import { isRecord } from '@/lib/guards';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  /** Weight in grams, so 2.5 kg steps stay exact. */
  grams: number;
}

export interface Session {
  id: string;
  name: string;
  exercises: Exercise[];
}

export interface GymData {
  /** Planned gym days, Monday first. */
  days: boolean[];
  sessions: Session[];
  /** Days trained. */
  done: IsoDate[];
}

export const EMPTY_GYM: GymData = {
  days: [false, false, false, false, false, false, false],
  sessions: [],
  done: [],
};

/** One step of weight on the − and + buttons. */
export const WEIGHT_STEP = 2500;

const isDate = (d: unknown): d is IsoDate => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const whole = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : fallback;

function readExercise(value: unknown): Exercise | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string')
    return null;
  return {
    id: value.id,
    name: value.name.slice(0, 60),
    sets: whole(value.sets, 1, 20, 3),
    reps: whole(value.reps, 1, 100, 10),
    grams: whole(value.grams, 0, 500_000, 0),
  };
}

function readSession(value: unknown): Session | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string')
    return null;
  const list = Array.isArray(value.exercises) ? value.exercises : [];
  return {
    id: value.id,
    name: value.name.slice(0, 60),
    exercises: list
      .map(readExercise)
      .filter((e): e is Exercise => e !== null)
      .slice(0, 30),
  };
}

export function readGym(value: unknown): GymData {
  if (!isRecord(value)) return EMPTY_GYM;
  const days = value.days;
  return {
    days:
      Array.isArray(days) && days.length === 7 && days.every((d) => typeof d === 'boolean')
        ? days.map(Boolean)
        : EMPTY_GYM.days,
    sessions: (Array.isArray(value.sessions) ? value.sessions : [])
      .map(readSession)
      .filter((s): s is Session => s !== null)
      .slice(0, 20),
    done: [...new Set((Array.isArray(value.done) ? value.done : []).filter(isDate))]
      .sort()
      .slice(-500),
  };
}

/** Monday of the week of a date. */
export function weekStart(date: IsoDate): IsoDate {
  return addDays(date, -weekdayOf(date));
}

/** No "missed" (spec 033): a planned day that passed without training is just a rest day. */
export type DayMark = 'done' | 'planned' | 'rest';

/** The current week, Monday to Sunday: trained, still planned, or rest. */
export function weekMarks(gym: GymData, today: IsoDate): { date: IsoDate; mark: DayMark }[] {
  const monday = weekStart(today);
  return gym.days.map((planned, i) => {
    const date = addDays(monday, i);
    const mark: DayMark = gym.done.includes(date)
      ? 'done'
      : planned && date >= today
        ? 'planned'
        : 'rest';
    return { date, mark };
  });
}

/** Sessions done this week, and how many are planned. */
export function weekCount(gym: GymData, today: IsoDate): { done: number; planned: number } {
  const marks = weekMarks(gym, today);
  return {
    done: marks.filter((m) => m.mark === 'done').length,
    planned: gym.days.filter(Boolean).length,
  };
}

/** Days trained in the month of a date. */
export function monthCount(gym: GymData, today: IsoDate): number {
  return gym.done.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length;
}

/** The next planned day not yet trained, from today on (within two weeks), or null. */
export function nextGymDay(gym: GymData, today: IsoDate): IsoDate | null {
  for (let i = 0; i < 14; i++) {
    const date = addDays(today, i);
    if (gym.days[weekdayOf(date)] && !gym.done.includes(date)) return date;
  }
  return null;
}

export function toggleDone(gym: GymData, date: IsoDate): GymData {
  const done = gym.done.includes(date)
    ? gym.done.filter((d) => d !== date)
    : [...gym.done, date].sort().slice(-500);
  return { ...gym, done };
}

export function toggleDay(gym: GymData, weekday: number): GymData {
  return { ...gym, days: gym.days.map((d, i) => (i === weekday ? !d : d)) };
}

/** Changes a weight by steps, never below zero. */
export function changeWeight(grams: number, steps: number): number {
  return Math.max(0, grams + steps * WEIGHT_STEP);
}

/** Weight as shown: 42.5 kg. */
export function formatKg(grams: number): string {
  const kg = grams / 1000;
  return `${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
}

export function updateSession(gym: GymData, id: string, change: (s: Session) => Session): GymData {
  return { ...gym, sessions: gym.sessions.map((s) => (s.id === id ? change(s) : s)) };
}
