import { useHealth } from '@/features/health/ui/use-health';
import { useProfile } from '@/features/profile/ui/use-profile';
import { todayIso } from '@/lib/dates';

import type { Strings } from '@/lib/i18n';
import { clockText } from '@/features/today/ui/clock';

import { sleepPlan, type SleepPlan } from '../domain';

/** Tonight's plan from tomorrow's wake-up, work hours and the sleep the person needs. */
export function useSleepPlan() {
  const { profile } = useProfile();
  const { firstTomorrow } = useHealth();
  return { plan: sleepPlan(profile, profile.sleepNeed, todayIso(), firstTomorrow), profile };
}

/** Why the plan wakes when it does, in one line. */
export function planReason(
  t: Strings,
  plan: SleepPlan,
  profile: { workFrom: number; sleepNeed: number },
): string {
  if (plan.forEvent !== null)
    return t.connect.forEvent(clockText(plan.forEvent), clockText(plan.wake));
  if (plan.forWork) return t.sleep.forWork(clockText(profile.workFrom), clockText(plan.wake));
  return t.sleep.usualWake(t.sleep.hours(profile.sleepNeed));
}
