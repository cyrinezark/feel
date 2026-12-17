import {
  getSdkStatus,
  initialize,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

import { localDay, localStamp, type HealthSource } from './source-types';

const range = (from: Date, to: Date) => ({
  timeRangeFilter: {
    operator: 'between' as const,
    startTime: from.toISOString(),
    endTime: to.toISOString(),
  },
});

/**
 * Health Connect (spec 034), read only. Samsung Health, Fitbit, Google Fit, Garmin and other
 * watch apps can write here.
 */
export const healthSource: HealthSource = {
  kind: 'healthConnect',
  available: async () => (await getSdkStatus()) === SdkAvailabilityStatus.SDK_AVAILABLE,
  connect: async () => {
    if (!(await initialize())) return false;
    const granted = await requestPermission([
      { accessType: 'read', recordType: 'SleepSession' },
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'ExerciseSession' },
      { accessType: 'read', recordType: 'MenstruationPeriod' },
    ]);
    return granted.length > 0;
  },
  read: async (from, to) => {
    await initialize();
    const [sleep, steps, exercise, periods] = await Promise.all([
      readRecords('SleepSession', range(from, to)),
      readRecords('Steps', range(from, to)),
      readRecords('ExerciseSession', range(from, to)),
      readRecords('MenstruationPeriod', range(from, to)),
    ]);
    return {
      sleep: sleep.records.map((s) => ({
        start: localStamp(new Date(s.startTime)),
        end: localStamp(new Date(s.endTime)),
        asleep: true,
      })),
      steps: steps.records.map((s) => ({ date: localDay(new Date(s.startTime)), count: s.count })),
      workouts: exercise.records.map((w) => ({
        date: localDay(new Date(w.startTime)),
        minutes: Math.round((Date.parse(w.endTime) - Date.parse(w.startTime)) / 60_000),
      })),
      flowDays: periods.records.map((p) => localDay(new Date(p.time))),
    };
  },
};
