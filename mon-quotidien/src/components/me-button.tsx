import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { useStrings } from '@/features/language/ui/use-strings';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { Icon } from './icon';
import { PressScale } from './press-scale';
import { ThemedText } from './themed-text';

/** The round button that opens Me (settings), at the top of every tab screen. */
export function MeButton() {
  const { t } = useStrings();
  const theme = useTheme();
  const { profile } = useProfile();
  // The first letter of the name, like in the prototype; a person icon until there is one.
  const initial = profile.name.trim().slice(0, 1).toUpperCase();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={t.today.openSettings}
      onPress={() => router.push('/settings')}
      hitSlop={8}
      depth={0.88}
      style={[styles.circle, { backgroundColor: withAlpha(theme.backgroundElement, 0.7) }]}
    >
      {initial ? (
        <ThemedText style={styles.initial}>{initial}</ThemedText>
      ) : (
        <Icon name="user" size={22} color={theme.text} />
      )}
    </PressScale>
  );
}

const styles = StyleSheet.create({
  initial: { fontSize: 17, fontWeight: 600 },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
