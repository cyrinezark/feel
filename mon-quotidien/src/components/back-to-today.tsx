import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { Icon } from './icon';
import { PressScale } from './press-scale';
import { ThemedText } from './themed-text';

/** On screens opened on top (Me): back to Today, even when opened from a link. */
export function BackToToday() {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      hitSlop={8}
      style={[styles.pill, { backgroundColor: withAlpha(theme.backgroundElement, 0.7) }]}
    >
      <ThemedText type="heading" themeColor="accent" style={styles.arrow}>
        ‹
      </ThemedText>
      <Icon name="sun" size={18} color={theme.accent} />
      <ThemedText type="label" themeColor="accent">
        {t.tabs.today}
      </ThemedText>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 22,
  },
  arrow: { marginTop: -2 },
});
