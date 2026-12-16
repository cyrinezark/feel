import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { mixColors } from '@/lib/colors';

import { TODAY_PARTS, type TodayPart } from '../domain';
import { PART_LOOK } from './parts';

const ORB = 420;

/**
 * The whole screen takes the colour of the current part (30% of it mixed into the page),
 * with a soft light that drifts to a new place for each part. Follows the finger.
 */
export function Backdrop({
  progress,
  parts = TODAY_PARTS,
  width: given,
}: {
  progress: SharedValue<number>;
  /** The parts shown, in order. */
  parts?: readonly TodayPart[];
  /** Width of the page; the window's width when not given. */
  width?: number;
}) {
  const theme = useTheme();
  const window = useWindowDimensions();
  const width = given ?? window.width;
  const height = window.height;
  const steps = parts.map((_, i) => i);
  const tints = parts.map((p) => mixColors(PART_LOOK[p].tint(theme), theme.background, 0.3));
  const glows = parts.map((p) => PART_LOOK[p].glow(theme));
  const xs = parts.map((p) => width / 2 - ORB / 2 + PART_LOOK[p].light[0] * width);
  const ys = parts.map((p) => height / 3 - ORB / 2 + PART_LOOK[p].light[1] * height);

  const page = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, steps, tints),
  }));
  const light = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(progress.value, steps, xs) },
      { translateY: interpolate(progress.value, steps, ys) },
    ],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, page]} pointerEvents="none">
      <Animated.View style={[styles.orb, light]}>
        <GlowCircles glows={glows} progress={progress} />
      </Animated.View>
    </Animated.View>
  );
}

/** One soft circle per part, cross-faded, because SVG gradients cannot be animated directly. */
function GlowCircles({ glows, progress }: { glows: string[]; progress: SharedValue<number> }) {
  return (
    <>
      {glows.map((color, i) => (
        <GlowCircle key={i} color={color} index={i} progress={progress} />
      ))}
    </>
  );
}

function GlowCircle({
  color,
  index,
  progress,
}: {
  color: string;
  index: number;
  progress: SharedValue<number>;
}) {
  const fade = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(progress.value - index), [0, 1], [1, 0], 'clamp'),
  }));
  const id = `glow${index}`;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, fade]}>
      <Svg width={ORB} height={ORB}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.42} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={ORB / 2} cy={ORB / 2} r={ORB / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  orb: { position: 'absolute', width: ORB, height: ORB },
});
