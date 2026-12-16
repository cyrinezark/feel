import type { IconName } from '@/components/icon';
import type { Colors } from '@/constants/theme';

import type { TodayPart } from '../domain';

type Palette = (typeof Colors)['light' | 'dark'];

/** How each part looks: icon, screen colour, and where its soft light sits. */
export const PART_LOOK: Record<
  TodayPart,
  {
    icon: IconName;
    tint: (c: Palette) => string;
    glow: (c: Palette) => string;
    light: [number, number];
  }
> = {
  overview: { icon: 'sparkles', tint: (c) => c.tint1, glow: (c) => c.accent, light: [-0.2, 0.05] },
  hello: { icon: 'sun', tint: (c) => c.hero, glow: (c) => c.tint3, light: [0.35, -0.08] },
  money: { icon: 'wallet', tint: (c) => c.tint2, glow: (c) => c.tint4, light: [-0.3, 0.3] },
};
