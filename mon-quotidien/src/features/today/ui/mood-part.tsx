import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { countTaken } from '@/features/meds/domain';
import { tickMed, useMeds } from '@/features/meds/ui/use-meds';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { MOOD_LEVELS, type MoodLevel } from '../domain';
import { clockText } from './clock';
import { NotSetUp, PartLink, partStyles } from './part-bits';
import { pickMood, useMood } from './use-today';

const MOUTHS: Record<MoodLevel, string> = {
  0: 'M10 21.5 Q15 16 20 21.5',
  1: 'M10.5 20.5 Q15 18 19.5 20.5',
  2: 'M10.5 19.5 L19.5 19.5',
  3: 'M10 18 Q15 22.5 20 18',
  4: 'M9 17 Q15 25 21 17',
};

/** Mood: five faces, one tap. Below, today's meds to tick (or how to add them). */
export function MoodPart({
  active,
  showMood,
  showMeds,
}: {
  active: boolean;
  showMood: boolean;
  showMeds: boolean;
}) {
  const { t } = useStrings();
  const mood = useMood();
  const { meds, taken } = useMeds();
  const done = countTaken(meds, taken);

  return (
    <View style={partStyles.part}>
      {showMood ? (
        <>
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
        </>
      ) : null}
      {showMeds ? (
        <RiseIn active={active} delay={240} style={styles.meds}>
          <ThemedText themeColor="textSecondary">
            {meds.length === 0
              ? t.today.mood.meds
              : `${t.today.mood.meds} · ${t.medsCard.taken(done, meds.length)}`}
          </ThemedText>
          {meds.length === 0 ? (
            <>
              <EmptyMeds />
              <NotSetUp text={t.today.mood.medsSetUp} />
              <PartLink label={t.today.mood.medsAction} href="/settings" icon="pill" />
            </>
          ) : (
            <View style={styles.medRow}>
              {meds.map((med) => (
                <MedTick
                  key={med.id}
                  name={med.name}
                  time={clockText(med.time)}
                  done={taken.includes(med.id)}
                  onPress={() => {
                    tickMed(med.id).catch(() => console.warn('Meds could not be saved.'));
                  }}
                />
              ))}
            </View>
          )}
        </RiseIn>
      ) : null}
    </View>
  );
}

function EmptyMeds() {
  const theme = useTheme();
  return (
    <View
      style={styles.medRow}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {[0, 1, 2].map((i) => (
        <View key={i} style={[styles.med, { borderColor: withAlpha(theme.textSecondary, 0.5) }]} />
      ))}
    </View>
  );
}

/** One med: a round tick that fills when taken, with its name and time. */
export function MedTick({
  name,
  time,
  done,
  onPress,
}: {
  name: string;
  time: string;
  done: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const still = useReducedMotion();
  const fill = useSharedValue(done ? 1 : 0);
  useEffect(() => {
    fill.set(still ? (done ? 1 : 0) : withSpring(done ? 1 : 0, { damping: 13, stiffness: 240 }));
  }, [done, fill, still]);
  const tick = useAnimatedStyle(() => ({ transform: [{ scale: fill.value }] }));

  return (
    <PressScale
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={`${name}, ${time}`}
      onPress={onPress}
      depth={0.9}
      style={styles.medButton}
    >
      <View
        style={[
          styles.medBox,
          {
            borderColor: done ? theme.accent : theme.textSecondary,
            backgroundColor: done ? theme.accent : 'transparent',
          },
        ]}
      >
        <Animated.View style={tick}>
          <Icon name="check" size={28} color={theme.onAccent} />
        </Animated.View>
      </View>
      <ThemedText type="label" numberOfLines={1} style={styles.medName}>
        {name}
      </ThemedText>
      <ThemedText type="label" themeColor="textSecondary">
        {time}
      </ThemedText>
    </PressScale>
  );
}

export function Face({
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
  medRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 18 },
  medButton: { width: 84, alignItems: 'center', gap: 6 },
  medBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medName: { fontWeight: 600 },
  med: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderStyle: 'dashed' },
});
