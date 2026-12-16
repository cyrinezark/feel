import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useProfile } from '@/features/profile/ui/use-profile';

/**
 * Bottom tab bar (iPhone and Android). Keep the same tabs as app-tabs.web.tsx.
 * Order as modules arrive (spec 031): Today, Food, Body, Mind, Home, Money. Me opens from Today.
 */
export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { t } = useStrings();
  const { on } = useProfile();

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundSelected}
      labelStyle={{ selected: { color: colors.accent } }}
      iconColor={{ selected: colors.accent }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t.tabs.today}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} md="today" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="food" hidden={!on('food')}>
        <NativeTabs.Trigger.Label>{t.tabs.food}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'fork.knife', selected: 'fork.knife' }}
          md="restaurant"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="body" hidden={!(on('sleep') || on('cycle') || on('gym'))}>
        <NativeTabs.Trigger.Label>{t.tabs.body}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'figure.walk', selected: 'figure.walk' }}
          md="directions_walk"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="mind" hidden={!on('mind')}>
        <NativeTabs.Trigger.Label>{t.tabs.mind}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'heart', selected: 'heart.fill' }} md="favorite" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="home" hidden={!on('home')}>
        <NativeTabs.Trigger.Label>{t.tabs.home}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="budget" hidden={!on('money')}>
        <NativeTabs.Trigger.Label>{t.tabs.budget}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'wallet.bifold', selected: 'wallet.bifold.fill' }}
          md="account_balance_wallet"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
