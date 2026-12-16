import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { MOOD_LEVELS, type MoodLevel } from '../domain';
import { NotSetUp, PartLink, partStyles } from './part-bits';
import { pickMood, useMood } from './use-today';

const MOUTHS: Record<MoodLevel, string> = {
  0: 'M10 21.5 Q15 16 20 21.5',
  1: 'M10.5 20.5 Q15 18 19.5 20.5',
  2: 'M10.5 19.5 L19.5 19.5',
  3: 'M10 18 Q15 22.5 20 18',
  4: 'M9 17 Q15 25 21 17',
};

/** Mood: five faces, one tap. Meds below, once they are set up. */
export function MoodPart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const mood = useMood();

  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <ThemedText style={partStyles.big} accessibilityRole="header">
          {t.today.mood.title}
        </ThemedText>
      </RiseIn>
      <RiseIn active={active} delay={80} style={styles.faces}>
        {MOOD_LEVELS.map((level) => (
          <Face
            key={level}
            level={level}
            label={t.today.mood.levels[level]}
            selected={mood === level}
            onPress={() => {
              pickMood(level).catch(() => console.warn('Mood could not be saved.'));
            }}
          />
        ))}
      </RiseIn>
      <ThemedText themeColor="accent" style={styles.name} accessibilityLiveRegion="polite">
        {mood === null ? ' ' : t.today.mood.levels[mood]}
      </ThemedText>
      <RiseIn active={active} delay={160}>
        <PartLink label={t.today.mood.happened} href="/mind" icon="sparkle" />
      </RiseIn>
      <RiseIn active={active} delay={240} style={styles.meds}>
        <ThemedText themeColor="textSecondary">{t.today.mood.meds}</ThemedText>
        <View
          style={styles.medRow}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[styles.med, { borderColor: withAlpha(theme.textSecondary, 0.5) }]}
            />
          ))}
        </View>
        <NotSetUp text={t.today.mood.medsSetUp} />
        <PartLink label={t.today.mood.medsAction} href="/mind" icon="pill" />
      </RiseIn>
    </View>
  );
}

function Face({
  level,
  label,
  selected,
  onPress,
}: {
  level: MoodLevel;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const still = useReducedMotion();
  const grow = useSharedValue(selected ? 1.2 : 1);
  useEffect(() => {
    const to = selected ? 1.2 : 1;
    grow.set(still ? to : withSpring(to, { damping: 12, stiffness: 220 }));
  }, [grow, selected, still]);
  const look = useAnimatedStyle(() => ({ transform: [{ scale: grow.value }] }));
  const ink = selected ? theme.onAccent : theme.textSecondary;

  return (
    <Animated.View style={look}>
      <PressScale
        accessibilityRole="radio"
        accessibilityLabel={label}
        accessibilityState={{ checked: selected }}
        onPress={onPress}
        depth={0.88}
        style={[
          styles.face,
          { backgroundColor: selected ? theme.accent : withAlpha(theme.backgroundElement, 0.7) },
        ]}
      >
        <Svg width={30} height={30} viewBox="0 0 30 30">
          <Circle cx={10.5} cy={12} r={1.8} fill={ink} />
          <Circle cx={19.5} cy={12} r={1.8} fill={ink} />
          <Path
            d={MOUTHS[level]}
            fill="none"
            stroke={ink}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </Svg>
      </PressScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  faces: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  face: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  name: { minHeight: 24, fontSize: 17, fontWeight: 600, textAlign: 'center' },
  meds: { alignItems: 'center', gap: 12, paddingTop: 8 },
  medRow: { flexDirection: 'row', gap: 18 },
  med: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderStyle: 'dashed' },
});
