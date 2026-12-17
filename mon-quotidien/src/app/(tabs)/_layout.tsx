import AppTabs from '@/components/app-tabs';
import { useHealthAutoSync } from '@/features/health/ui/use-health';

/** The screens of the bottom bar. */
export default function TabsLayout() {
  // Health app, watches and calendars are read in the background of every screen (spec 034).
  useHealthAutoSync();
  return <AppTabs />;
}
