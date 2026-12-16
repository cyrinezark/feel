import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { leftToSpendHeadline } from '@/features/budget/domain';
import { useLeftToSpend } from '@/features/budget/ui/use-budget';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import type { TodayPart } from '../domain';
import { clockText } from './clock';

interface OverviewPartProps {
  wake: number | null;
  onOpen: (part: TodayPart) => void;
}

/** Overview: one floating bubble per part, each opening its part. */
export function OverviewPart({ wake, onOpen }: OverviewPartProps) {
  const { t, lang } = useStrings();
  const { result, hasAccounts } = useLeftToSpend();
  const money =
    result === null ? '…' : hasAccounts ? leftToSpendHeadline(result.amount, lang) : t.budget.setUp;

  return (
    <View style={styles.part}>
      <ThemedText type="title" style={styles.center} accessibilityRole="header">
        {t.today.helloAgain}
      </ThemedText>
      <View style={styles.bubbles}>
        <Bubble
          icon="sun"
          title={t.today.parts.hello}
          value={wake === null ? t.today.notUpYet : t.today.upAt(clockText(wake))}
          delay={0}
          onPress={() => onOpen('hello')}
        />
        <Bubble
          icon="wallet"
          title={t.today.parts.money}
          value={money}
          delay={900}
          onPress={() => onOpen('money')}
        />
      </View>
    </View>
  );
}

interface BubbleProps {
  icon: IconName;
  title: string;
  value: string;
  delay: number;
  onPress: () => void;
}

function Bubble({ icon, title, value, delay, onPress }: BubbleProps) {
  const theme = useTheme();
  const still = useReducedMotion();
  const lift = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    lift.set(
      withDelay(
        delay,
        withRepeat(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }), -1, true),
      ),
    );
  }, [delay, lift, still]);
  const bob = useAnimatedStyle(() => ({ transform: [{ translateY: -8 * lift.value }] }));

  return (
    <Animated.View style={bob}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${value}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.bubble,
          { backgroundColor: withAlpha(theme.backgroundElement, 0.62), borderColor: theme.border },
          pressed && styles.pressed,
        ]}
      >
        <Icon name={icon} size={28} color={theme.accent} />
        <ThemedText type="heading" numberOfLines={1} adjustsFontSizeToFit style={styles.center}>
          {value}
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          {title}
        </ThemedText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  part: { alignItems: 'center', gap: 32, width: '100%' },
  center: { textAlign: 'center' },
  bubbles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 20 },
  bubble: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 16,
  },
  pressed: { transform: [{ scale: 0.95 }] },
});
