import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { wheelOffset, wheelOpacity, type TodayPart } from '../domain';
import { PART_LOOK } from './parts';

const RADIUS = 420;
const TOP = 30;
const STEP = (12 * Math.PI) / 180;
export const WHEEL_HEIGHT = 104;

interface PartWheelProps {
  parts: readonly TodayPart[];
  labels: Record<TodayPart, string>;
  label: string;
  current: number;
  progress: SharedValue<number>;
  /** Width of the wheel; the window's width when not given. */
  width?: number;
  onPick: (index: number) => void;
}

/**
 * The curved wheel above the tab bar: the current part sits in the middle, the others on
 * both sides along a circle. It turns with the finger while swiping between parts.
 */
export function PartWheel({
  parts,
  labels,
  label,
  current,
  progress,
  width: given,
  onPick,
}: PartWheelProps) {
  const theme = useTheme();
  const window = useWindowDimensions();
  const width = given ?? window.width;
  const cx = width / 2;
  const half = Math.min(cx + 20, RADIUS * 0.9);
  const rise = RADIUS - Math.sqrt(RADIUS ** 2 - half ** 2);
  const arc = `M ${cx - half} ${TOP + rise} A ${RADIUS} ${RADIUS} 0 0 1 ${cx + half} ${TOP + rise}`;

  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={styles.wheel}>
      <Svg width={width} height={WHEEL_HEIGHT} style={StyleSheet.absoluteFill}>
        <Path
          d={arc}
          fill="none"
          stroke={theme.border}
          strokeWidth={2}
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
      </Svg>
      {parts.map((part, i) => (
        <WheelItem
          key={part}
          index={i}
          count={parts.length}
          cx={cx}
          part={part}
          text={labels[part]}
          selected={i === current}
          progress={progress}
          onPress={() => onPick(i)}
        />
      ))}
    </View>
  );
}

interface WheelItemProps {
  index: number;
  count: number;
  cx: number;
  part: TodayPart;
  text: string;
  selected: boolean;
  progress: SharedValue<number>;
  onPress: () => void;
}

function WheelItem({ index, count, cx, part, text, selected, progress, onPress }: WheelItemProps) {
  const theme = useTheme();
  const place = useAnimatedStyle(() => {
    const offset = wheelOffset(index, progress.value, count);
    const angle = offset * STEP;
    const near = interpolate(Math.abs(offset), [0, 1], [1, 0], 'clamp');
    return {
      opacity: wheelOpacity(offset, count),
      transform: [
        { translateX: cx + RADIUS * Math.sin(angle) - 38 },
        { translateY: TOP + RADIUS * (1 - Math.cos(angle)) - 27 },
        { scale: 0.74 + 0.26 * near },
      ],
    };
  });

  return (
    <Animated.View style={[styles.item, place]}>
      <PressScale
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        accessibilityLabel={text}
        onPress={onPress}
        hitSlop={6}
        depth={0.86}
        style={styles.press}
      >
        <View
          style={[
            styles.bubble,
            selected
              ? [styles.glow, { backgroundColor: theme.accent, shadowColor: theme.accent }]
              : { backgroundColor: withAlpha(theme.backgroundElement, 0.8) },
          ]}
        >
          <Icon
            name={PART_LOOK[part].icon}
            size={24}
            color={selected ? theme.onAccent : theme.textSecondary}
          />
        </View>
        <ThemedText
          type="label"
          themeColor={selected ? 'text' : 'textSecondary'}
          numberOfLines={1}
          style={selected ? styles.labelOn : undefined}
        >
          {text}
        </ThemedText>
      </PressScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wheel: { height: WHEEL_HEIGHT, overflow: 'hidden' },
  item: { position: 'absolute', left: 0, top: 0, width: 76 },
  press: { alignItems: 'center', gap: 4 },
  bubble: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  labelOn: { fontWeight: 700 },
});
