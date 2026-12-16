import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Panel, PanelTitle } from '@/components/panel';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

const IN_MS = 4000;
const OUT_MS = 6000;

/** A circle that grows for 4 s (breathe in) and shrinks for 6 s (breathe out). */
export function BreathingGuide({ stretch }: { stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const [on, setOn] = useState(false);
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const size = useSharedValue(0.55);

  useEffect(() => {
    if (!on) {
      // A new animation replaces the running one.
      size.set(withTiming(0.55, { duration: 400 }));
      return;
    }
    size.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: IN_MS, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.55, { duration: OUT_MS, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    );
    // The words follow the circle: in for 4 s, out for 6 s.
    let inPhase = true;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      setPhase(inPhase ? 'in' : 'out');
      timer = setTimeout(
        () => {
          inPhase = !inPhase;
          next();
        },
        inPhase ? IN_MS : OUT_MS,
      );
    };
    next();
    return () => clearTimeout(timer);
  }, [on, size]);

  const circle = useAnimatedStyle(() => ({ transform: [{ scale: size.get() }] }));

  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle icon="wave">{t.mind.breathing}</PanelTitle>
      <View style={styles.breathBox}>
        <Animated.View
          style={[styles.circle, { backgroundColor: withAlpha(theme.accent, 0.85) }, circle]}
        />
        <ThemedText style={styles.breathWord} accessibilityLiveRegion="polite">
          {on ? (phase === 'in' ? t.mind.breatheIn : t.mind.breatheOut) : ''}
        </ThemedText>
      </View>
      <PressScale
        accessibilityRole="button"
        onPress={() => setOn(!on)}
        style={[
          styles.button,
          { backgroundColor: on ? 'transparent' : theme.accent, borderColor: theme.accent },
        ]}
      >
        <ThemedText style={[styles.strong, { color: on ? theme.text : theme.onAccent }]}>
          {on ? t.mind.stop : t.mind.start}
        </ThemedText>
      </PressScale>
    </Panel>
  );
}

const BUBBLES = 25;

/** Bubble wrap to pop, for restless hands. */
export function BubbleWrap({ stretch }: { stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const [popped, setPopped] = useState<boolean[]>(() =>
    Array.from({ length: BUBBLES }, () => false),
  );
  const count = popped.filter(Boolean).length;
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle
        icon="dot"
        right={
          <ThemedText type="label" themeColor="textSecondary">
            {t.mind.popped(count)}
          </ThemedText>
        }
      >
        {t.mind.bubbles}
      </PanelTitle>
      <View style={styles.sheet}>
        {popped.map((p, i) => (
          <PressScale
            key={i}
            accessibilityRole="button"
            accessibilityState={{ disabled: p }}
            accessibilityLabel={`${t.mind.bubbles} ${i + 1}`}
            disabled={p}
            onPress={() => setPopped((list) => list.map((v, j) => (j === i ? true : v)))}
            style={[
              styles.bubble,
              p
                ? { backgroundColor: 'transparent', borderColor: theme.border }
                : { backgroundColor: withAlpha(theme.accent, 0.35), borderColor: theme.accent },
            ]}
          >
            {null}
          </PressScale>
        ))}
      </View>
      <PressScale
        accessibilityRole="button"
        onPress={() => setPopped(Array.from({ length: BUBBLES }, () => false))}
        style={[styles.button, { borderColor: theme.border }]}
      >
        <ThemedText style={styles.strong}>{t.mind.newSheet}</ThemedText>
      </PressScale>
    </Panel>
  );
}

const styles = StyleSheet.create({
  grow: { flexGrow: 1 },
  strong: { fontWeight: 600 },
  breathBox: { height: 220, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', width: 200, height: 200, borderRadius: 100 },
  breathWord: { fontSize: 20, fontWeight: 700, color: '#FFF4F6' },
  button: {
    height: 46,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  bubble: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5 },
});
