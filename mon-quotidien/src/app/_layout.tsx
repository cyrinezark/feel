import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { startAccount } from '@/features/account/ui/use-account';
import { setUpNotificationDisplay } from '@/features/reminders/ui/notifications';
import {
  rescheduleOnLanguageChange,
  syncRemindersOnStart,
} from '@/features/reminders/ui/use-reminders';

setUpNotificationDisplay();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    syncRemindersOnStart().catch(() => console.warn('Reminders could not be scheduled.'));
    return rescheduleOnLanguageChange();
  }, []);

  useEffect(() => startAccount(), []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AppTabs />
    </ThemeProvider>
  );
}
