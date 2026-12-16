import { Platform, useWindowDimensions } from 'react-native';

import { BottomTabInset } from '@/constants/theme';

/** From this width (a computer or a big tablet), the app uses the wide layout. */
export const WIDE_FROM = 900;

/** Width of the sidebar that replaces the bottom bar in the wide layout. */
export const SIDEBAR_WIDTH = 240;

/** True on a wide screen (web only: the phone app keeps its bottom bar). */
export function useWide(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= WIDE_FROM;
}

/** Room to leave at the bottom for the tab bar: none when the sidebar is used. */
export function useTabBarInset(): number {
  return useWide() ? 0 : BottomTabInset;
}
