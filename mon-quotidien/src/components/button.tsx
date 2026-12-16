import { StyleSheet, type PressableProps } from 'react-native';

import { PressScale } from '@/components/press-scale';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  /** primary: the one main action on a screen. plain: quiet text button. */
  variant?: 'primary' | 'plain';
}

export function Button({ title, variant = 'plain', ...rest }: ButtonProps) {
  const theme = useTheme();
  const primary = variant === 'primary';

  return (
    <PressScale
      accessibilityRole="button"
      hitSlop={8}
      style={[styles.base, primary && [styles.primary, { backgroundColor: theme.accent }]]}
      {...rest}
    >
      <ThemedText
        type="label"
        style={[styles.text, { color: primary ? theme.onAccent : theme.accent }]}
      >
        {title}
      </ThemedText>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  primary: {
    alignSelf: 'stretch',
    alignItems: 'center',
    borderRadius: Radius.large,
    paddingHorizontal: Spacing.four,
  },
  text: {
    fontSize: 17,
    fontWeight: 600,
  },
});
