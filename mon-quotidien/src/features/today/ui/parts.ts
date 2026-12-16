import type { IconName } from '@/components/icon';
import type { Colors } from '@/constants/theme';

import type { TodayPart } from '../domain';

type Palette = (typeof Colors)['light' | 'dark'];

// Where the soft light sits, from the prototype (its 360 px light on a 390 × 844 screen),
// as a share of the screen from the middle.
const light = (left: number, top: number): [number, number] => [
  (left + 180 - 195) / 390,
  (top + 180 - 844 / 3) / 844,
];

/** How each part looks: icon, screen colour, and its soft light (colour and place). */
export const PART_LOOK: Record<
  TodayPart,
  {
    icon: IconName;
    tint: (c: Palette) => string;
    glow: (c: Palette) => string;
    light: [number, number];
  }
> = {
  overview: {
    icon: 'sparkles',
    tint: (c) => c.tint1,
    glow: (c) => c.accent,
    light: light(-80, 40),
  },
  hello: { icon: 'sun', tint: (c) => c.hero, glow: (c) => c.accent, light: light(60, -60) },
  mood: { icon: 'heart', tint: (c) => c.tint2, glow: (c) => c.tint4, light: light(-120, 160) },
  food: { icon: 'bowl', tint: (c) => c.tint1, glow: (c) => c.tint3, light: light(80, 120) },
  cycle: { icon: 'drop', tint: (c) => c.period, glow: (c) => c.period, light: light(-40, 60) },
  gym: { icon: 'dumbbell', tint: (c) => c.tint3, glow: (c) => c.accent, light: light(120, 200) },
  money: { icon: 'wallet', tint: (c) => c.hero, glow: (c) => c.tint4, light: light(-100, -40) },
  home: { icon: 'home', tint: (c) => c.tint2, glow: (c) => c.tint3, light: light(40, 260) },
};
