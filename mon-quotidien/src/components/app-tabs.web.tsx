import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';

import { MaxContentWidth } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { Icon, type IconName } from './icon';
import { ThemedText } from './themed-text';

/** Bottom tab bar for the web preview. Keep the same tabs as app-tabs.tsx. */
export default function AppTabs() {
  const { t } = useStrings();
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="sun">{t.tabs.today}</TabButton>
          </TabTrigger>
          <TabTrigger name="budget" href="/budget" asChild>
            <TabButton icon="wallet">{t.tabs.budget}</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: IconName };

export function TabButton({ children, isFocused, icon, ...props }: TabButtonProps) {
  const theme = useTheme();
  const color = isFocused ? theme.accent : theme.textSecondary;
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
      accessibilityState={{ selected: isFocused }}
    >
      <Icon name={icon} size={24} color={color} />
      <ThemedText type="label" style={[styles.tabLabel, { color }]}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const theme = useTheme();
  return (
    <View
      {...props}
      style={[
        styles.bar,
        {
          backgroundColor: withAlpha(theme.background, 0.55),
          borderTopColor: withAlpha(theme.border, 0.5),
        },
      ]}
    >
      <View style={styles.inner}>{props.children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    borderTopWidth: 1,
    paddingTop: 6,
    paddingBottom: 14,
    alignItems: 'center',
  },
  inner: { flexDirection: 'row', width: '100%', maxWidth: MaxContentWidth },
  tab: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 6 },
  tabLabel: { fontSize: 11, lineHeight: 14 },
  pressed: { opacity: 0.7 },
});
