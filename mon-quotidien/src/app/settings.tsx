import { Screen } from '@/components/screen';
import { MorningReminderCard } from '@/features/reminders/ui/morning-reminder-card';

/** Me: settings. Everything is off until turned on, and can be turned off again. */
export default function SettingsScreen() {
  return (
    <Screen title="Me" subtitle="Your settings. Everything here can be turned off.">
      <MorningReminderCard />
    </Screen>
  );
}
