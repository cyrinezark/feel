import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackToToday } from '@/components/back-to-today';
import { MeButton } from '@/components/me-button';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing, type ThemeColor } from '@/constants/theme';
import { useTabBarInset, useWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { mixColors } from '@/lib/colors';

interface ScreenProps {
  title: string;
  /** Small grey line under the title (e.g. today's date). */
  subtitle?: string;
  /** The screen's own colour, mixed into the whole background (spec 031). */
  tint?: ThemeColor;
  /** Leave room for the bottom bar (false for screens opened on top, like Me). */
  tabBar?: boolean;
  children: ReactNode;
}

/** Standard screen: scrollable, safe-area aware, centred and width-limited on large screens. */
export function Screen({ title, subtitle, tint, tabBar = true, children }: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const wide = useWide();
  const barInset = useTabBarInset();

  return (
    <ScrollView
      style={{
        backgroundColor: tint ? mixColors(theme[tint], theme.background, 0.3) : theme.background,
      }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + (wide ? Spacing.six : Spacing.four),
          paddingBottom: insets.bottom + (tabBar ? barInset : 0) + Spacing.five,
        },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.inner}>
        {tabBar ? wide ? null : <MeButton /> : <BackToToday />}
        <View style={styles.header}>
          <ThemedText type="title" accessibilityRole="header">
            {title}
          </ThemedText>
          {subtitle ? <ThemedText themeColor="textSecondary">{subtitle}</ThemedText> : null}
        </View>
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.one,
    paddingHorizontal: Spacing.one,
  },
});
