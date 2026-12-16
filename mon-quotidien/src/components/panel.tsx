import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { Icon, type IconName } from './icon';
import { ThemedText } from './themed-text';

/** A computer section from the prototype: a thin outline, a title with its icon. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return <View style={[styles.panel, { borderColor: theme.border }, style]}>{children}</View>;
}

export function PanelTitle({
  icon,
  children,
  right,
}: {
  icon: IconName;
  children: string;
  right?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.titleRow}>
      <Icon name={icon} size={18} color={theme.accent} />
      <ThemedText style={styles.title} accessibilityRole="header">
        {children}
      </ThemedText>
      {right}
    </View>
  );
}

/** A soft filled tile: small label, big value, one line under it. */
export function Tile({
  icon,
  label,
  value,
  sub,
  style,
}: {
  icon: IconName;
  label: string;
  value: string;
  sub: string;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}. ${sub}`}
      style={[styles.tile, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }, style]}
    >
      <View style={styles.tileLabel}>
        <Icon name={icon} size={16} color={theme.accent} />
        <ThemedText type="label" themeColor="textSecondary">
          {label}
        </ThemedText>
      </View>
      <ThemedText style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </ThemedText>
      <ThemedText type="label" themeColor="textSecondary" numberOfLines={2}>
        {sub}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 30, padding: 18, gap: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontSize: 16, fontWeight: 600 },
  tile: { borderRadius: 30, padding: 18, gap: 6, justifyContent: 'space-between' },
  tileLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tileValue: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: 700,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
});
