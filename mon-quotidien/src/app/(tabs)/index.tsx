import { TodayDesk } from '@/features/today/ui/today-desk';
import { TodayScreen } from '@/features/today/ui/today-screen';
import { useWide } from '@/hooks/use-layout';

/** Today: one part at a time on a phone (spec 031), the whole dashboard on a computer. */
export default function TodayRoute() {
  return useWide() ? <TodayDesk /> : <TodayScreen />;
}
