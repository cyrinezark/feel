import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { Legend, SetUpNote, partStyles } from './part-bits';

const SIZE = 250;
const R = 100;
const LENGTH = 2 * Math.PI * R;
// A typical 28-day cycle, only to draw the empty wheel: first and last day of each phase.
const PHASE_DAYS: [number, number][] = [
  [1, 5],
  [6, 13],
  [14, 16],
  [17, 28],
];

/** Cycle: the phase wheel. Drawn faded with no day until the cycle is set up. */
export function CyclePart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.today.cycle;
  const colors = [theme.period, theme.tint2, theme.tint4, theme.tint3];
  const phases = c.phases.map((name, i) => ({ name, color: colors[i] ?? theme.track }));

  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <View style={styles.wheel}>
          <Svg width={SIZE} height={SIZE} style={styles.faded}>
            <G rotation={-90} origin={`${SIZE / 2}, ${SIZE / 2}`}>
              {PHASE_DAYS.map(([from, to], i) => {
                const segment = ((to - from + 1) / 28) * LENGTH - 5;
                return (
                  <Circle
                    key={from}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={R}
                    fill="none"
                    stroke={colors[i]}
                    strokeWidth={20}
                    strokeDasharray={`${segment} ${LENGTH}`}
                    rotation={((from - 1) / 28) * 360 + 0.9}
                    origin={`${SIZE / 2}, ${SIZE / 2}`}
                  />
                );
              })}
            </G>
          </Svg>
          <View style={[StyleSheet.absoluteFill, styles.middle]}>
            <ThemedText type="label" themeColor="textSecondary">
              {c.day}
            </ThemedText>
            <ThemedText style={styles.day}>—</ThemedText>
            <ThemedText style={styles.title}>{c.title}</ThemedText>
          </View>
        </View>
      </RiseIn>
      <RiseIn active={active} delay={80}>
        <Legend items={phases} />
      </RiseIn>
      <RiseIn active={active} delay={160}>
        <SetUpNote text={c.setUpText} action={c.action} href="/body" />
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  wheel: { width: SIZE, height: SIZE },
  faded: { opacity: 0.35 },
  middle: { alignItems: 'center', justifyContent: 'center' },
  day: { fontSize: 56, lineHeight: 62, fontWeight: 700, letterSpacing: -2 },
  title: { fontSize: 16, fontWeight: 600 },
});
