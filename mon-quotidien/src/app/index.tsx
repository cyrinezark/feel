import { Screen } from '@/components/screen';
import { LeftToSpendCard } from '@/features/budget/ui/left-to-spend-card';
import { useStrings } from '@/features/language/ui/use-strings';
import { formatDate, todayIso } from '@/lib/dates';

/** Today: the home screen. One glance, nothing to decide. */
export default function TodayScreen() {
  const { t } = useStrings();
  return (
    <Screen title={t.today.title} subtitle={formatDate(todayIso())}>
      <LeftToSpendCard />
    </Screen>
  );
}
