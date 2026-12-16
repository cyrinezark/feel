import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { mixColors } from '@/lib/colors';
import { startAccount } from '@/features/account/ui/use-account';
import { useStrings } from '@/features/language/ui/use-strings';
import { setUpNotificationDisplay } from '@/features/reminders/ui/notifications';
import {
  rescheduleOnLanguageChange,
  syncRemindersOnStart,
} from '@/features/reminders/ui/use-reminders';

setUpNotificationDisplay();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];
  const { t } = useStrings();

  useEffect(() => {
    syncRemindersOnStart().catch(() => console.warn('Reminders could not be scheduled.'));
    return rescheduleOnLanguageChange();
  }, []);

  useEffect(() => startAccount(), []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: true,
            title: '',
            headerBackTitle: t.tabs.today,
            headerStyle: { backgroundColor: mixColors(colors.tint1, colors.background, 0.3) },
            headerTintColor: colors.accent,
            headerShadowVisible: false,
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
