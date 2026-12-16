import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useProfile } from '@/features/profile/ui/use-profile';
import { dayEnergy } from '@/features/today/domain';
import { clockText } from '@/features/today/ui/clock';
import { useWake } from '@/features/today/ui/use-today';

/** Body › Sleep: tonight's plan from today's wake time (or the usual one). */
export function SleepSection() {
  const { t } = useStrings();
  const s = t.sleep;
  const { profile } = useProfile();
  const { wake } = useWake();
  const start = wake ?? profile.wake;
  const day = dayEnergy(start);
  const rows = [
    { label: s.wake, time: clockText(start) },
    { label: s.windDown, time: clockText((day.bed - 60 + 24 * 60) % (24 * 60)) },
    { label: s.bedBy, time: clockText(day.bed) },
  ];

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
            {wake === null ? s.fromUsual : s.fromToday}
          </ThemedText>
        </Card>
      </RiseIn>
      <RiseIn delay={80}>
        <Card>
          <ThemedText themeColor="textSecondary">{s.comingSoon}</ThemedText>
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
});
