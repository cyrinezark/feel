import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { SetUpNote, partStyles } from './part-bits';

const SIZE = 200;
const R = 84;
const LENGTH = 2 * Math.PI * R;

/** Gym: sessions this week and the week's days. Empty until gym days are chosen. */
export function GymPart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const g = t.today.gym;
  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <View style={styles.ring}>
          <Svg width={SIZE} height={SIZE}>
            {[0, 1, 2].map((i) => (
              <Circle
                key={i}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={R}
                fill="none"
                stroke={theme.track}
                strokeWidth={18}
                strokeLinecap="round"
                strokeDasharray={`${LENGTH / 3 - 26} ${LENGTH}`}
                rotation={i * 120 + 13 - 90}
                origin={`${SIZE / 2}, ${SIZE / 2}`}
              />
            ))}
          </Svg>
          <View style={[StyleSheet.absoluteFill, styles.middle]}>
            <ThemedText style={styles.count}>—</ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {g.thisWeek}
            </ThemedText>
          </View>
        </View>
      </RiseIn>
      <RiseIn active={active} delay={80}>
        <ThemedText style={partStyles.big}>{g.title}</ThemedText>
      </RiseIn>
      <RiseIn active={active} delay={160} style={styles.week}>
        {g.days.map((day, i) => (
          <View key={i} style={styles.day}>
            <View style={[styles.dot, { backgroundColor: theme.track }]} />
            <ThemedText type="label" themeColor="textSecondary">
              {day}
            </ThemedText>
          </View>
        ))}
      </RiseIn>
      <RiseIn active={active} delay={240}>
        <SetUpNote text={g.setUpText} action={g.action} href="/body" />
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: SIZE, height: SIZE },
  middle: { alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 44, lineHeight: 50, fontWeight: 700 },
  week: { flexDirection: 'row', gap: 8 },
  day: { alignItems: 'center', gap: 6 },
  dot: { width: 30, height: 30, borderRadius: 15 },
});
