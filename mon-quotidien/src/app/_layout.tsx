import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { accountsConfigured } from '@/features/account/data/supabase';
import { startAccount, useAccount } from '@/features/account/ui/use-account';
import { WelcomeScreen } from '@/features/account/ui/welcome-screen';
import { OnboardingScreen } from '@/features/profile/ui/onboarding-screen';
import { useProfile } from '@/features/profile/ui/use-profile';
import { setUpNotificationDisplay } from '@/features/reminders/ui/notifications';
import {
  rescheduleOnLanguageChange,
  syncRemindersOnStart,
} from '@/features/reminders/ui/use-reminders';

setUpNotificationDisplay();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme === 'dark' ? 'dark' : 'light'];

  useEffect(() => {
    syncRemindersOnStart().catch(() => console.warn('Reminders could not be scheduled.'));
    return rescheduleOnLanguageChange();
  }, []);

  useEffect(() => startAccount(), []);
  const { email, ready, recovering } = useAccount();
  // Accounts are on: nobody signed in means the welcome screen; wait to know before showing anything.
  // After a "reset your password" link, the new password comes first.
  // Then the first-launch questions, until they are finished.
  const { profile, loaded } = useProfile();
  const signIn = !accountsConfigured
    ? null
    : !ready
      ? 'waiting'
      : email === null || recovering
        ? 'welcome'
        : null;
  const gate = signIn ?? (!loaded ? 'waiting' : profile.done ? null : 'onboarding');

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View
        style={styles.fill}
        accessibilityElementsHidden={gate !== null}
        importantForAccessibility={gate ? 'no-hide-descendants' : 'auto'}
      >
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="settings" />
        </Stack>
      </View>
      {gate ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}>
          {gate === 'welcome' ? <WelcomeScreen recovering={recovering} /> : null}
          {gate === 'onboarding' ? <OnboardingScreen /> : null}
        </View>
      ) : null}
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
