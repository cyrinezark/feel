import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

interface RiseInProps {
  delay?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Fades and rises its content into place when it first appears. */
export function RiseIn({ delay = 0, style, children }: RiseInProps) {
  const still = useReducedMotion();
  const shown = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    shown.set(withDelay(delay, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) })));
  }, [delay, shown]);
  const look = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: 16 * (1 - shown.value) }],
  }));
  return <Animated.View style={[style, look]}>{children}</Animated.View>;
}
