/**
 * A typical day's energy, counted from the time someone gets up. These are common patterns
 * (alertness peaks a few hours after waking, dips after lunch, comes back in the late
 * afternoon), shown as "around" times, never as rules.
 */

/** Minutes after midnight, 0–1439. */
export type ClockMinutes = number;

export interface DayEnergy {
  focus: ClockMinutes;
  dip: ClockMinutes;
  secondWind: ClockMinutes;
  bed: ClockMinutes;
}

const HOUR = 60;
const DAY = 24 * HOUR;

/** How long after waking each moment usually comes, and how strong it is. */
const FOCUS = { after: 3 * HOUR, height: 1, width: 2 * HOUR };
const SECOND_WIND = { after: 10 * HOUR, height: 0.75, width: 1.8 * HOUR };
const PEAKS = [FOCUS, SECOND_WIND];
const DIP = { after: 7 * HOUR, depth: 0.35, width: 1.2 * HOUR };
const AWAKE_FOR = 16 * HOUR;

const onClock = (minutes: number): ClockMinutes => ((Math.round(minutes) % DAY) + DAY) % DAY;

export function dayEnergy(wake: ClockMinutes): DayEnergy {
  return {
    focus: onClock(wake + FOCUS.after),
    dip: onClock(wake + DIP.after),
    secondWind: onClock(wake + SECOND_WIND.after),
    bed: onClock(wake + AWAKE_FOR),
  };
}

const bell = (x: number, centre: number, width: number) =>
  Math.exp(-((x - centre) ** 2) / (2 * width ** 2));

/** Energy from 0 to 1, `sinceWake` minutes after getting up (0 to 16 hours). */
export function energyAt(sinceWake: number): number {
  const peaks = PEAKS.reduce((sum, p) => sum + p.height * bell(sinceWake, p.after, p.width), 0);
  const dip = DIP.depth * bell(sinceWake, DIP.after, DIP.width);
  const level = 0.15 + 0.85 * peaks - dip;
  return Math.max(0, Math.min(1, level));
}

/** Points along the awake day, for drawing the curve: `[share of the day 0–1, energy 0–1]`. */
export function energyCurve(points: number): [number, number][] {
  return Array.from({ length: points }, (_, i) => {
    const share = points === 1 ? 0 : i / (points - 1);
    return [share, energyAt(share * AWAKE_FOR)];
  });
}

/** Where `now` falls in the awake day, 0–1 (clamped), for placing the sun on the curve. */
export function dayShare(wake: ClockMinutes, now: ClockMinutes): number {
  const since = onClock(now - wake);
  return Math.min(1, since / AWAKE_FOR);
}
