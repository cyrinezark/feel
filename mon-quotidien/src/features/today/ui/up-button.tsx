import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const WIDTH = 200;
const HEIGHT = 60;

interface UpButtonProps {
  label: string;
  onUp: () => void;
}

/** The "I'm up" pill: it pops, rings ripple out, then the day appears. */
export function UpButton({ label, onUp }: UpButtonProps) {
  const theme = useTheme();
  const still = useReducedMotion();
  const pop = useSharedValue(1);
  const ripple = useSharedValue(0);
  const look = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const press = () => {
    if (still) {
      onUp();
      return;
    }
    pop.set(
      withSequence(
        withSpring(1.12, { damping: 8, stiffness: 260 }),
        withTiming(1, { duration: 200 }),
      ),
    );
    ripple.set(0);
    ripple.set(withTiming(1, { duration: 750, easing: Easing.out(Easing.quad) }));
    setTimeout(onUp, 650);
  };

  return (
    <View style={styles.box}>
      <Ring progress={ripple} color={theme.accent} from={1} to={1.9} />
      <Ring progress={ripple} color={theme.accent} from={1} to={1.45} />
      <Animated.View style={look}>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={press}
          depth={0.9}
          style={[styles.button, { backgroundColor: theme.accent, shadowColor: theme.accent }]}
        >
          <Icon name="sun" size={22} color={theme.onAccent} />
          <ThemedText type="heading" themeColor="onAccent" style={styles.text}>
            {label}
          </ThemedText>
        </PressScale>
      </Animated.View>
    </View>
  );
}

function Ring({
  progress,
  color,
  from,
  to,
}: {
  progress: SharedValue<number>;
  color: string;
  from: number;
  to: number;
}) {
  const look = useAnimatedStyle(() => ({
    opacity: progress.value === 0 ? 0 : 0.55 * (1 - progress.value),
    transform: [{ scale: from + (to - from) * progress.value }],
  }));
  return <Animated.View pointerEvents="none" style={[styles.ring, { borderColor: color }, look]} />;
}

const styles = StyleSheet.create({
  box: {
    width: WIDTH,
    height: HEIGHT,
    marginVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: WIDTH,
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOpacity: 0.35,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  text: { fontSize: 19, fontWeight: 700 },
  ring: {
    position: 'absolute',
    width: WIDTH,
    height: HEIGHT,
    borderRadius: HEIGHT / 2,
    borderWidth: 3,
  },
});
