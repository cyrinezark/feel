import { Screen } from '@/components/screen';
import { LeftToSpendCard } from '@/features/budget/ui/left-to-spend-card';
import { formatDate, todayIso } from '@/lib/dates';

/** Today: the home screen. One glance, nothing to decide. */
export default function TodayScreen() {
  return (
    <Screen title="Today" subtitle={formatDate(todayIso())}>
      <LeftToSpendCard />
    </Screen>
  );
}
