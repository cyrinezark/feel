/**
 * Feel design tokens: minimal and neutral.
 *
 * The wine palette of the design prototype (spec 031). Each part of the app has its own
 * colour (tint1–4, hero), mixed into the page so the whole screen changes with the part.
 * One accent colour for things you can tap. No red or green for money: amounts are
 * information, not judgement.
 * Text colours keep at least 4.5:1 contrast on their backgrounds.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1A0E11',
    textSecondary: '#76656A',
    background: '#FFFFFF',
    backgroundElement: '#F7F0F1',
    backgroundSelected: '#F8E6EB',
    border: '#EADCDF',
    accent: '#8E1B3A',
    onAccent: '#FFFFFF',
    /** Part colours, from light to strong. Mixed into the page for full-screen backgrounds. */
    tint1: '#F0CCD6',
    tint2: '#DE9AAE',
    tint3: '#C2607E',
    tint4: '#A3304F',
    hero: '#590D22',
    /** Text on the hero colour. */
    heroInk: '#FFF4F6',
    heroMuted: '#E6B9C4',
    heroLine: '#8A3A50',
    /** Period days in the cycle. */
    period: '#D9707F',
    track: '#D8CACD',
  },
  dark: {
    text: '#F6EDEF',
    textSecondary: '#A8959A',
    background: '#0E0809',
    backgroundElement: '#1C1013',
    backgroundSelected: '#3A1520',
    border: '#35222A',
    accent: '#F2A7B8',
    onAccent: '#0E0809',
    tint1: '#4A1F2B',
    tint2: '#7A3448',
    tint3: '#B45C75',
    tint4: '#E08BA0',
    hero: '#590D22',
    heroInk: '#FFF4F6',
    heroMuted: '#E6B9C4',
    heroLine: '#8A3A50',
    period: '#E07A8C',
    track: '#3A2A30',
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
