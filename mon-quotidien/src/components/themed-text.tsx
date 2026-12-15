import { StyleSheet, Text, type TextProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Text styles, from biggest to smallest. Sizes scale with the phone's text size setting.
 * - display: the one big number on a screen (amounts use tabular digits so they don't jump)
 * - title: screen title
 * - heading: section title
 * - default: body text
 * - label: small caption above or below something
 */
export type TextType = 'display' | 'title' | 'heading' | 'default' | 'label';

export type ThemedTextProps = TextProps & {
  type?: TextType;
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: {
    fontSize: 52,
    lineHeight: 60,
    fontWeight: 600,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: 700,
    letterSpacing: -0.5,
  },
  heading: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 600,
  },
  default: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: 400,
  },
  label: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: 500,
  },
});
