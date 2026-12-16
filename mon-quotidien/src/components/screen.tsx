import { Children, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackToToday } from '@/components/back-to-today';
import { MeButton } from '@/components/me-button';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing, type ThemeColor } from '@/constants/theme';
import { SIDEBAR_WIDTH, useTabBarInset, useWide } from '@/hooks/use-layout';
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

/** How many columns fit next to the sidebar: 3 on a big screen, 2 on a small one. */
export function useDeskColumns(): number {
  const { width } = useWindowDimensions();
  return width - SIDEBAR_WIDTH >= 1050 ? 3 : 2;
}

/** Spreads cards over columns, in reading order (1st, 2nd, 3rd column, then back to the 1st). */
export function DeskColumns({ children, count }: { children: ReactNode; count?: number }) {
  const fit = useDeskColumns();
  const items = Children.toArray(children);
  const n = Math.max(1, Math.min(count ?? fit, items.length));
  const columns = Array.from({ length: n }, (_, c) => items.filter((_, i) => i % n === c));
  return (
    <View style={styles.columns}>
      {columns.map((column, c) => (
        <View key={c} style={styles.column}>
          {column}
        </View>
      ))}
    </View>
  );
}

/**
 * Standard screen: scrollable and safe-area aware. On a phone, one centred column; on a
 * computer, the full width with the cards spread over columns.
 */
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
          paddingTop: insets.top + (wide ? 28 : Spacing.four),
          paddingBottom: insets.bottom + (tabBar ? barInset : 0) + Spacing.five,
        },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={wide ? styles.wideInner : styles.inner}>
        {tabBar ? wide ? null : <MeButton /> : <BackToToday />}
        <View style={styles.header}>
          <ThemedText type="title" accessibilityRole="header">
            {title}
          </ThemedText>
          {subtitle ? <ThemedText themeColor="textSecondary">{subtitle}</ThemedText> : null}
        </View>
        {wide ? <DeskColumns>{children}</DeskColumns> : children}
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
  wideInner: { width: '100%', paddingHorizontal: 16, gap: 18 },
  columns: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  column: { flex: 1, gap: 14, minWidth: 0 },
  header: {
    gap: Spacing.one,
    paddingHorizontal: Spacing.one,
  },
});
