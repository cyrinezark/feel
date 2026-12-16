import { dayEnergy, type ClockMinutes } from './energy';
import type { MoodLevel } from './mood';

export type DayNote =
  | { kind: 'morning' }
  | { kind: 'low' }
  | { kind: 'dip'; at: ClockMinutes }
  | { kind: 'bed'; at: ClockMinutes };

/**
 * The one gentle line shown on the computer's Today: a low mood comes first; before getting
 * up, how to start; then the energy dip until it has passed; then bedtime.
 */
export function dayNote(
  wake: ClockMinutes | null,
  mood: MoodLevel | null,
  now: ClockMinutes,
): DayNote {
  if (mood !== null && mood <= 1) return { kind: 'low' };
  if (wake === null) return { kind: 'morning' };
  const { dip, bed } = dayEnergy(wake);
  const sinceWake = (now - wake + 24 * 60) % (24 * 60);
  const dipSinceWake = (dip - wake + 24 * 60) % (24 * 60);
  return sinceWake <= dipSinceWake + 60 ? { kind: 'dip', at: dip } : { kind: 'bed', at: bed };
}

/** Moves today's wake time by some minutes, staying within the day. */
export function shiftWake(minutes: ClockMinutes, by: number): ClockMinutes {
  return Math.max(0, Math.min(24 * 60 - 1, minutes + by));
}
