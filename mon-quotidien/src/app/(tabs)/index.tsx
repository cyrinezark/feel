import { useProfile } from '@/features/profile/ui/use-profile';
import { TodayDesk } from '@/features/today/ui/today-desk';
import { TodayScreen } from '@/features/today/ui/today-screen';
import { useWide } from '@/hooks/use-layout';

/**
 * Today: the whole dashboard on a computer; on a phone, one part at a time on the wheel
 * (spec 031) or every part on one page, as the person chose (spec 033).
 */
export default function TodayRoute() {
  const wide = useWide();
  const { profile } = useProfile();
  if (wide || profile.todayView === 'list') return <TodayDesk />;
  return <TodayScreen />;
}
