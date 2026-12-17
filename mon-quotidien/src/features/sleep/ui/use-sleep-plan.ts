import { useProfile } from '@/features/profile/ui/use-profile';
import { todayIso } from '@/lib/dates';

import { sleepPlan } from '../domain';

/** Tonight's plan from tomorrow's wake-up, work hours and the sleep the person needs. */
export function useSleepPlan() {
  const { profile } = useProfile();
  return { plan: sleepPlan(profile, profile.sleepNeed, todayIso()), profile };
}
