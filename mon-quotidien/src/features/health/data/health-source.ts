import type { HealthSource } from './source-types';

/** On the web there is no health store to read: open Feel on the phone (spec 034). */
export const healthSource: HealthSource = {
  kind: null,
  available: async () => false,
  connect: async () => false,
  read: async () => ({ sleep: [], steps: [], workouts: [], flowDays: [] }),
};
