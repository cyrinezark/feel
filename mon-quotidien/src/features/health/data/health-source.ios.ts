import {
  CategoryValueMenstrualFlow,
  CategoryValueSleepAnalysis,
  isHealthDataAvailable,
  queryCategorySamples,
  queryQuantitySamples,
  queryWorkoutSamples,
  requestAuthorization,
} from '@kingstinct/react-native-healthkit';

import { localDay, localStamp, type HealthSource } from './source-types';

/**
 * Apple Health (spec 034), read only. Apple Watch and the apps of most other watches
 * (Garmin Connect, Withings, Oura, Polar…) write here, so this covers them.
 */
export const healthSource: HealthSource = {
  kind: 'appleHealth',
  available: async () => isHealthDataAvailable(),
  connect: async () =>
    requestAuthorization({
      toRead: [
        'HKCategoryTypeIdentifierSleepAnalysis',
        'HKQuantityTypeIdentifierStepCount',
        'HKWorkoutTypeIdentifier',
        'HKCategoryTypeIdentifierMenstrualFlow',
      ],
    }),
  read: async (from, to) => {
    const filter = { date: { startDate: from, endDate: to } };
    const [sleep, steps, workouts, flow] = await Promise.all([
      queryCategorySamples('HKCategoryTypeIdentifierSleepAnalysis', { limit: 0, filter }),
      queryQuantitySamples('HKQuantityTypeIdentifierStepCount', {
        limit: 0,
        filter,
        unit: 'count',
      }),
      queryWorkoutSamples({ limit: 0, filter }),
      queryCategorySamples('HKCategoryTypeIdentifierMenstrualFlow', { limit: 0, filter }),
    ]);
    return {
      sleep: sleep.map((s) => ({
        start: localStamp(s.startDate),
        end: localStamp(s.endDate),
        asleep:
          s.value !== CategoryValueSleepAnalysis.inBed &&
          s.value !== CategoryValueSleepAnalysis.awake,
      })),
      steps: steps.map((s) => ({ date: localDay(s.startDate), count: s.quantity })),
      workouts: workouts.map((w) => ({
        date: localDay(w.startDate),
        minutes: Math.round((w.endDate.getTime() - w.startDate.getTime()) / 60_000),
      })),
      flowDays: flow
        .filter((f) => f.value !== CategoryValueMenstrualFlow.none)
        .map((f) => localDay(f.startDate)),
    };
  },
};
