import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { stepSleepNeed } from '@/features/profile/domain';
import { updateProfile } from '@/features/profile/ui/use-profile';
import { clockText } from '@/features/today/ui/clock';
import { useTheme } from '@/hooks/use-theme';

import { useHealth } from '@/features/health/ui/use-health';

import { planReason, useSleepPlan } from './use-sleep-plan';

/**
 * Body › Sleep (spec 033): tonight's wind-down and bedtime, worked out from tomorrow's wake-up
 * (earlier on a work day) and the sleep the person needs, set right here.
 */
export function SleepSection() {
  const { t } = useStrings();
  const theme = useTheme();
  const s = t.sleep;
  const { plan, profile } = useSleepPlan();
  const health = useHealth();
  const night = health.lastNight;
  const rows = [
    { label: s.windDown, time: clockText(plan.windDown) },
    { label: s.bedBy, time: clockText(plan.bed) },
    { label: s.upTomorrow, time: clockText(plan.wake) },
  ];
  const need = profile.sleepNeed;
  const change = (steps: number) => void updateProfile({ sleepNeed: stepSleepNeed(need, steps) });

  return (
    <View style={styles.list}>
      <RiseIn>
        <Card>
          <ThemedText type="heading">{s.title}</ThemedText>
          <View style={styles.row}>
            {rows.map((row) => (
              <View key={row.label} style={styles.item}>
                <ThemedText type="label" themeColor="textSecondary">
                  {row.label}
                </ThemedText>
                <ThemedText style={styles.time}>{row.time}</ThemedText>
              </View>
            ))}
          </View>
          <ThemedText type="label" themeColor="textSecondary">
            {planReason(t, plan, profile)}
          </ThemedText>
        </Card>
      </RiseIn>
      {health.connections.health ? (
        <RiseIn delay={40}>
          <Card>
            <ThemedText type="heading">{t.connect.lastNight}</ThemedText>
            {night ? (
              <>
                <ThemedText style={styles.time}>
                  {t.connect.asleep(s.hours(night.asleep))}
                </ThemedText>
                <ThemedText themeColor="textSecondary">
                  {t.connect.bedToWake(clockText(night.bed), clockText(night.wake))}
                </ThemedText>
              </>
            ) : (
              <ThemedText themeColor="textSecondary">{t.connect.noNight}</ThemedText>
            )}
            {health.weekAverage !== null ? (
              <ThemedText type="label" themeColor="textSecondary">
                {t.connect.weekAverage(s.hours(health.weekAverage))}
              </ThemedText>
            ) : null}
          </Card>
        </RiseIn>
      ) : null}
      <RiseIn delay={80}>
        <Card>
          <ThemedText type="label" themeColor="textSecondary">
            {s.need}
          </ThemedText>
          <View style={styles.stepper}>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel={s.lessSleep}
              onPress={() => change(-1)}
              style={[styles.round, { borderColor: theme.border }]}
            >
              <ThemedText style={styles.sign}>−</ThemedText>
            </PressScale>
            <ThemedText style={styles.time}>{s.hours(need)}</ThemedText>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel={s.moreSleep}
              onPress={() => change(1)}
              style={[styles.round, { borderColor: theme.border }]}
            >
              <ThemedText style={styles.sign}>+</ThemedText>
            </PressScale>
          </View>
          {health.connections.health ? null : (
            <ThemedText type="label" themeColor="textSecondary">
              {s.automaticSoon}
            </ThemedText>
          )}
        </Card>
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  item: { flex: 1, alignItems: 'center', gap: 2 },
  time: { fontSize: 26, lineHeight: 32, fontWeight: 700, fontVariant: ['tabular-nums'] },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sign: { fontSize: 22, lineHeight: 26 },
});
