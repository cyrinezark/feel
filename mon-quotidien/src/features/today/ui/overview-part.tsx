import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { Icon, type IconName } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { leftToSpendHeadline } from '@/features/budget/domain';
import { useLeftToSpend } from '@/features/budget/ui/use-budget';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { thingsLeftToday, type MoodLevel, type TodayPart } from '../domain';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useCycle } from '@/features/cycle/ui/use-cycle';
import { useGym } from '@/features/gym/ui/use-gym';
import { useHome } from '@/features/home/ui/use-home';
import { share } from '@/features/food/domain';
import { useFood } from '@/features/food/ui/use-food';
import { countTaken } from '@/features/meds/domain';
import { useMeds } from '@/features/meds/ui/use-meds';

import { clockText } from './clock';
import { partStyles } from './part-bits';

// The prototype's bubble layout, in a 350 × 345 box: centre and size of each bubble.
const BOX_W = 350;
const BOX_H = 345;

interface BubbleSpec {
  part: TodayPart;
  icon: IconName;
  value: string;
  label: string;
  share: number;
  d: number;
  cx: number;
  cy: number;
}

interface OverviewPartProps {
  wake: number | null;
  mood: MoodLevel | null;
  name: string;
  /** The parts shown: bubbles of hidden parts are left out. */
  parts: readonly TodayPart[];
  active: boolean;
  /** Room available for the bubbles. */
  width: number;
  onOpen: (part: TodayPart) => void;
}

/** Overview: one floating circle per part; its ring shows how far along it is. */
export function OverviewPart({
  wake,
  mood,
  name,
  parts,
  active,
  width,
  onOpen,
}: OverviewPartProps) {
  const { t, lang } = useStrings();
  const { result, hasAccounts } = useLeftToSpend();
  const setUp = t.today.setUp;
  const money = result !== null && hasAccounts;
  const { on } = useProfile();
  const { meds, taken } = useMeds();
  const done = countTaken(meds, taken);
  const cycle = useCycle();
  const gym = useGym();
  const home = useHome();
  const food = useFood();
  const foodNumbers = useProfile().detailed('food');
  const day = cycle.has ? cycle.now : null;

  const bubbles: BubbleSpec[] = [
    {
      part: 'hello',
      icon: 'sun',
      value: wake === null ? '—' : clockText(wake),
      label: wake === null ? t.today.notUpYet : t.today.upAtLabel,
      share: wake === null ? 0 : 0.17,
      d: 112,
      cx: 70,
      cy: 64,
    },
    {
      part: 'mood',
      icon: 'heart',
      value: mood === null ? '?' : t.today.mood.levels[mood],
      label: t.today.parts.mood,
      share: mood === null ? 0 : (mood + 1) / 5,
      d: 96,
      cx: 185,
      cy: 48,
    },
    {
      part: 'mood',
      icon: 'pill',
      value: '—',
      label: t.today.mood.meds,
      share: 0,
      d: 92,
      cx: 290,
      cy: 78,
    },
    {
      part: 'food',
      icon: 'bowl',
      // Light (spec 033): meals ticked today; detailed: kcal against the goal.
      value: !foodNumbers
        ? `${food.meals.length}/3`
        : food.started
          ? String(food.totals.kcal)
          : '—',
      label: !foodNumbers || food.started ? t.today.parts.food : setUp,
      share: !foodNumbers
        ? Math.min(1, food.meals.length / 3)
        : food.started
          ? share(food.totals.kcal, food.goals.kcal)
          : 0,
      d: 112,
      cx: 124,
      cy: 178,
    },
    {
      part: 'cycle',
      icon: 'drop',
      value: day ? t.cycle.day(day.day) : '—',
      label: day ? t.cycle.phases[day.phase] : setUp,
      share: day ? Math.min(1, day.day / cycle.length) : 0,
      d: 104,
      cx: 246,
      cy: 192,
    },
    {
      part: 'gym',
      icon: 'dumbbell',
      value: gym.planned ? t.gym.ofPlanned(gym.count.done, gym.count.planned) : '—',
      label: gym.planned ? t.today.parts.gym : setUp,
      share: gym.planned ? gym.count.done / Math.max(1, gym.count.planned) : 0,
      d: 84,
      cx: 52,
      cy: 282,
    },
    {
      part: 'money',
      icon: 'wallet',
      value: money ? leftToSpendHeadline(result.amount, lang) : '—',
      label: money ? t.budget.leftToSpend : setUp,
      share: money && result.total > 0 ? result.amount / result.total : 0,
      d: 100,
      cx: 160,
      cy: 292,
    },
    {
      part: 'home',
      icon: 'home',
      value: home.home.chores.length > 0 ? String(home.due.length) : '—',
      label: home.home.chores.length > 0 ? t.today.parts.home : setUp,
      share: home.home.chores.length > 0 ? 1 / (1 + home.due.length) : 0,
      d: 88,
      cx: 272,
      cy: 296,
    },
  ];
  // Keep the prototype's places, in order, for the bubbles that are shown.
  const slots = bubbles.map(({ d, cx, cy }) => ({ d, cx, cy }));
  const shown = bubbles
    .filter((b) => parts.includes(b.part))
    .filter((b) => (b.icon === 'pill' ? on('meds') : b.icon === 'heart' ? on('mind') : true))
    .map((b, i) => ({ ...b, ...(slots[i] ?? slots[0]) }));
  const k = Math.min(1.15, Math.max(0.7, width / BOX_W));

  return (
    <View style={partStyles.part}>
      <RiseIn active={active} style={styles.heading}>
        <ThemedText style={partStyles.big} accessibilityRole="header">
          {name ? t.greetingWithName(t.today.helloAgain, name) : t.today.helloAgain}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.left}>
          {t.today.thingsLeft(
            thingsLeftToday(wake, on('mind') ? mood : 0) + Math.max(0, meds.length - done),
          )}
        </ThemedText>
      </RiseIn>
      <View style={{ width: BOX_W * k, height: BOX_H * k }}>
        {shown.map((b, i) => (
          <Bubble
            key={b.icon}
            spec={b}
            index={i}
            scale={k}
            active={active}
            onPress={() => onOpen(b.part)}
          />
        ))}
      </View>
    </View>
  );
}

function Bubble({
  spec,
  index,
  scale,
  active,
  onPress,
}: {
  spec: BubbleSpec;
  index: number;
  scale: number;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const still = useReducedMotion();
  const bob = useSharedValue(0);
  const shown = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    if (still) return;
    bob.set(
      withDelay(
        index * 700,
        withRepeat(
          withTiming(1, { duration: (4.5 + (index % 3)) * 500, easing: Easing.inOut(Easing.sin) }),
          -1,
          true,
        ),
      ),
    );
  }, [bob, index, still]);

  useEffect(() => {
    if (still) return;
    shown.set(
      active
        ? withDelay(index * 45, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }))
        : 0,
    );
  }, [active, index, shown, still]);

  const look = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: -5 * bob.value }, { scale: 0.6 + 0.4 * shown.value }],
  }));

  const d = spec.d * scale;
  const r = d / 2 - 4;
  const length = 2 * Math.PI * r;
  const share = Math.max(0, Math.min(1, spec.share));
  const bigOne = spec.d > 100;

  return (
    <Animated.View
      style={[
        styles.bubbleBox,
        {
          left: (spec.cx - spec.d / 2) * scale,
          top: (spec.cy - spec.d / 2) * scale,
          width: d,
          height: d,
        },
        look,
      ]}
    >
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={`${spec.label}: ${spec.value}`}
        onPress={onPress}
        depth={0.92}
        style={[
          styles.bubble,
          {
            width: d,
            height: d,
            borderRadius: d / 2,
            backgroundColor: withAlpha(theme.backgroundElement, 0.72),
          },
        ]}
      >
        <Svg width={d} height={d} style={styles.arc}>
          {share > 0 ? (
            <Circle
              cx={d / 2}
              cy={d / 2}
              r={r}
              fill="none"
              stroke={theme.accent}
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={`${length} ${length}`}
              strokeDashoffset={length * (1 - share)}
            />
          ) : (
            <Circle
              cx={d / 2}
              cy={d / 2}
              r={r}
              fill="none"
              stroke={theme.track}
              strokeWidth={2}
              strokeDasharray="3 6"
            />
          )}
        </Svg>
        <Icon name={spec.icon} size={bigOne ? 20 : 16} color={theme.accent} />
        <ThemedText
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.value, { fontSize: (bigOne ? 20 : 16) * Math.min(1, scale) }]}
        >
          {spec.value}
        </ThemedText>
        <ThemedText numberOfLines={1} themeColor="textSecondary" style={styles.label}>
          {spec.label}
        </ThemedText>
      </PressScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  heading: { alignItems: 'center', gap: 4 },
  left: { fontSize: 16, textAlign: 'center' },
  bubbleBox: { position: 'absolute' },
  bubble: { alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 8 },
  arc: { position: 'absolute', left: 0, top: 0, transform: [{ rotate: '-90deg' }] },
  value: { fontWeight: 700, fontVariant: ['tabular-nums'], textAlign: 'center' },
  label: { fontSize: 11, lineHeight: 14 },
});
