import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useGym } from '@/features/gym/ui/use-gym';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { weekdayOf } from '@/lib/dates';

import { PartLink, SetUpNote, partStyles } from './part-bits';

const SIZE = 200;
const R = 84;
const LENGTH = 2 * Math.PI * R;

/** Gym: sessions this week on a ring, the week's days, and the next gym day. */
export function GymPart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const g = t.today.gym;
  const { today, week, count, next, planned } = useGym();
  const segments = Math.max(1, count.planned);
  const gap = segments > 1 ? 26 : 0;
  const todayPlanned = week.find((d) => d.date === today)?.mark === 'planned';

  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <View style={styles.ring}>
          <Svg width={SIZE} height={SIZE}>
            {Array.from({ length: segments }, (_, i) => (
              <Circle
                key={i}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={R}
                fill="none"
                stroke={planned && i < count.done ? theme.accent : theme.track}
                strokeWidth={18}
                strokeLinecap="round"
                strokeDasharray={`${Math.max(1, LENGTH / segments - gap)} ${LENGTH}`}
                rotation={(i * 360) / segments + (gap / LENGTH) * 180 - 90}
                origin={`${SIZE / 2}, ${SIZE / 2}`}
              />
            ))}
          </Svg>
          <View style={[StyleSheet.absoluteFill, styles.middle]}>
            <ThemedText style={styles.count}>
              {planned ? t.gym.ofPlanned(count.done, count.planned) : '—'}
            </ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {g.thisWeek}
            </ThemedText>
          </View>
        </View>
      </RiseIn>
      <RiseIn active={active} delay={80}>
        <ThemedText style={partStyles.big}>
          {!planned ? g.title : todayPlanned ? t.gym.gymDay : t.gym.restDay}
        </ThemedText>
      </RiseIn>
      <RiseIn active={active} delay={160} style={styles.week}>
        {week.map(({ date, mark }, i) => (
          <View key={date} style={styles.day}>
            <View
              style={[
                styles.dot,
                mark === 'done'
                  ? { backgroundColor: theme.accent }
                  : mark === 'planned'
                    ? [styles.dashed, { borderColor: theme.accent }]
                    : { backgroundColor: theme.track },
                date === today && {
                  shadowColor: theme.accent,
                  shadowOpacity: 0.6,
                  shadowRadius: 8,
                },
              ]}
            />
            <ThemedText type="label" themeColor="textSecondary">
              {g.days[i]}
            </ThemedText>
          </View>
        ))}
      </RiseIn>
      {planned ? (
        <>
          {next && next !== today ? (
            <RiseIn active={active} delay={200}>
              <ThemedText themeColor="textSecondary">
                {t.gym.next(t.gym.weekdays[weekdayOf(next)] ?? '')}
              </ThemedText>
            </RiseIn>
          ) : null}
          <RiseIn active={active} delay={240}>
            <PartLink label={t.gym.sessionsLink} href="/body?section=gym" icon="dumbbell" />
          </RiseIn>
        </>
      ) : (
        <RiseIn active={active} delay={240}>
          <SetUpNote text={g.setUpText} action={g.action} href="/body?section=gym" />
        </RiseIn>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { width: SIZE, height: SIZE },
  middle: { alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 40, lineHeight: 48, fontWeight: 700 },
  week: { flexDirection: 'row', gap: 8 },
  day: { alignItems: 'center', gap: 6 },
  dot: { width: 30, height: 30, borderRadius: 15 },
  dashed: { borderWidth: 2, borderStyle: 'dashed' },
});
