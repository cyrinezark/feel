/**
 * My Day design tokens: minimal and neutral.
 *
 * Greys do almost all the work; there is one accent colour, used sparingly for things
 * you can tap. No red or green for money: amounts are information, not judgement.
 * Text colours keep at least 4.5:1 contrast on their backgrounds.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#111111',
    textSecondary: '#6B6B6B',
    background: '#FFFFFF',
    backgroundElement: '#F3F3F3',
    backgroundSelected: '#E6E6E6',
    border: '#E2E2E2',
    accent: '#2F5BEA',
    onAccent: '#FFFFFF',
  },
  dark: {
    text: '#F5F5F5',
    textSecondary: '#A1A1A6',
    background: '#0B0B0C',
    backgroundElement: '#1C1C1E',
    backgroundSelected: '#2C2C2E',
    border: '#2C2C2E',
    accent: '#8AA4FF',
    onAccent: '#0B0B0C',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 10,
  medium: 16,
  large: 24,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 72 }) ?? 0;
export const MaxContentWidth = 560;
