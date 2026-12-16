import { Screen } from '@/components/screen';
import { AccountCard } from '@/features/account/ui/account-card';
import { LanguageCard } from '@/features/language/ui/language-card';
import { useStrings } from '@/features/language/ui/use-strings';
import { MorningReminderCard } from '@/features/reminders/ui/morning-reminder-card';

/** Me: settings. Everything is off until turned on, and can be turned off again. */
export default function SettingsScreen() {
  const { t } = useStrings();
  return (
    <Screen title={t.me.title} subtitle={t.me.subtitle} tint="tint1" tabBar={false}>
      <AccountCard />
      <MorningReminderCard />
      <LanguageCard />
    </Screen>
  );
}
