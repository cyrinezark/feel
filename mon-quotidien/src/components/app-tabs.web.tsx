import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { useState, type ComponentProps } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';

import { MaxContentWidth } from '@/constants/theme';
import { SIDEBAR_WIDTH, useWide } from '@/hooks/use-layout';
import { useStrings } from '@/features/language/ui/use-strings';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { Icon, type IconName } from './icon';
import { MeButton } from './me-button';
import { ThemedText } from './themed-text';

/** Bottom tab bar for the web preview. Keep the same tabs as app-tabs.tsx. */
export default function AppTabs() {
  const { t } = useStrings();
  const { on } = useProfile();
  const wide = useWide();
  return (
    <Tabs>
      <TabSlot style={wide ? styles.slotWide : styles.slot} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="sun">{t.tabs.today}</TabButton>
          </TabTrigger>
          <TabTrigger name="food" href="/food" asChild>
            <TabButton icon="bowl" hidden={!on('food')}>
              {t.tabs.food}
            </TabButton>
          </TabTrigger>
          <TabTrigger name="body" href="/body" asChild>
            <TabButton icon="wave" hidden={!(on('sleep') || on('cycle') || on('gym'))}>
              {t.tabs.body}
            </TabButton>
          </TabTrigger>
          <TabTrigger name="mind" href="/mind" asChild>
            <TabButton icon="heart" hidden={!on('mind')}>
              {t.tabs.mind}
            </TabButton>
          </TabTrigger>
          <TabTrigger name="home" href="/home" asChild>
            <TabButton icon="home" hidden={!on('home')}>
              {t.tabs.home}
            </TabButton>
          </TabTrigger>
          <TabTrigger name="budget" href="/budget" asChild>
            <TabButton icon="wallet" hidden={!on('money')}>
              {t.tabs.budget}
            </TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: IconName; hidden?: boolean };

export function TabButton({ children, isFocused, icon, hidden, ...props }: TabButtonProps) {
  const theme = useTheme();
  const wide = useWide();
  const [hovered, setHovered] = useState(false);
  const color = isFocused ? theme.accent : theme.textSecondary;
  // A part that is turned off keeps its route but has no button.
  if (hidden) return null;
  return (
    <Pressable
      {...props}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        wide ? styles.sideTab : styles.tab,
        wide && isFocused && { backgroundColor: withAlpha(theme.accent, 0.14) },
        wide &&
          hovered &&
          !isFocused && { backgroundColor: withAlpha(theme.backgroundElement, 0.8) },
        pressed && styles.pressed,
      ]}
      accessibilityState={{ selected: isFocused }}
    >
      <Icon name={icon} size={24} color={color} />
      <ThemedText type="label" style={[wide ? styles.sideLabel : styles.tabLabel, { color }]}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const theme = useTheme();
  const wide = useWide();
  if (wide) {
    return (
      <View
        {...props}
        style={[
          styles.sidebar,
          {
            backgroundColor: withAlpha(theme.backgroundElement, 0.5),
            borderRightColor: theme.border,
          },
        ]}
      >
        <View style={styles.brand}>
          <View style={[styles.logo, { backgroundColor: theme.hero }]}>
            <Icon name="heart" size={20} color={theme.tint4} />
          </View>
          <ThemedText type="heading">Feel</ThemedText>
        </View>
        <View style={styles.sideTabs}>{props.children}</View>
        <View style={styles.sideMe}>
          <MeButton />
        </View>
      </View>
    );
  }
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
  slot: { height: '100%' },
  slotWide: { height: '100%', marginLeft: SIDEBAR_WIDTH },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    borderRightWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 28,
    gap: 28,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8 },
  logo: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  sideTabs: { gap: 4, flex: 1 },
  sideTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  sideLabel: { fontSize: 16, lineHeight: 20, fontWeight: 600 },
  sideMe: { paddingHorizontal: 8 },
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
