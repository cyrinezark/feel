import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

interface PressScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  /** How small it gets while pressed (0.94 = 6% smaller). */
  depth?: number;
  children: ReactNode;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * A button that sinks a little under the finger and springs back. The style goes on the button
 * itself, so sizes like width: '48%' or flex: 1 are measured against its parent.
 */
export function PressScale({
  style,
  depth = 0.94,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: PressScaleProps) {
  const still = useReducedMotion();
  const scale = useSharedValue(1);
  const look = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const to = (value: number) => {
    if (!still) scale.set(withSpring(value, { damping: 14, stiffness: 320, mass: 0.6 }));
  };

  return (
    <AnimatedPressable
      style={[style, look]}
      onPressIn={(e) => {
        to(depth);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        onPressOut?.(e);
      }}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}
