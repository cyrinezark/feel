import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { Icon } from './icon';

/** The round button that opens Me (settings), at the top left of every tab screen. */
export function MeButton() {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.today.openSettings}
      onPress={() => router.push('/settings')}
      hitSlop={8}
      style={({ pressed }) => [
        styles.circle,
        { backgroundColor: withAlpha(theme.backgroundElement, 0.7) },
        pressed && styles.pressed,
      ]}
    >
      <Icon name="user" size={22} color={theme.text} />
    </Pressable>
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
  pressed: { opacity: 0.7 },
});
