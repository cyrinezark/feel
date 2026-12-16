import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { Icon } from './icon';
import { PressScale } from './press-scale';

/** The round button that opens Me (settings), at the top left of every tab screen. */
export function MeButton() {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={t.today.openSettings}
      onPress={() => router.push('/settings')}
      hitSlop={8}
      depth={0.88}
      style={[styles.circle, { backgroundColor: withAlpha(theme.backgroundElement, 0.7) }]}
    >
      <Icon name="user" size={22} color={theme.text} />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
