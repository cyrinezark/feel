import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { dayEnergy, dayShare, greetingFor } from '../domain';
import { clockText } from './clock';
import { EnergyCurve } from './energy-curve';
import { clearUp, markUp, minutesNow } from './use-today';

interface HelloPartProps {
  now: Date;
  wake: number | null;
}

/** Hello: greeting, the time, "I'm up"; once up, the shape of the day. */
export function HelloPart({ now, wake }: HelloPartProps) {
  const { t } = useStrings();
  const theme = useTheme();
  const greeting = t.today.greeting[greetingFor(now.getHours())];
  const time = clockText(minutesNow(now));

  if (wake === null) {
    return (
      <View style={styles.part}>
        <ThemedText type="title" style={styles.center} accessibilityRole="header">
          {greeting}
        </ThemedText>
        <ThemedText type="display" style={styles.center}>
          {time}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            markUp().catch(() => console.warn('Wake time could not be saved.'));
          }}
          style={({ pressed }) => [
            styles.upButton,
            { backgroundColor: theme.accent, shadowColor: theme.accent },
            pressed && styles.pressed,
          ]}
        >
          <ThemedText type="heading" themeColor="onAccent">
            {t.today.up}
          </ThemedText>
        </Pressable>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {t.today.upHint}
        </ThemedText>
      </View>
    );
  }

  const day = dayEnergy(wake);
  return (
    <View style={styles.part}>
      <ThemedText type="title" style={styles.center} accessibilityRole="header">
        {greeting}
      </ThemedText>
      <View style={styles.row}>
        <ThemedText themeColor="textSecondary">{t.today.upAt(clockText(wake))}</ThemedText>
        <Pressable
          accessibilityRole="button"
          hitSlop={10}
          onPress={() => {
            clearUp().catch(() => console.warn('Wake time could not be cleared.'));
          }}
        >
          <ThemedText themeColor="accent">{t.today.notYet}</ThemedText>
        </Pressable>
      </View>
      <EnergyCurve share={dayShare(wake, minutesNow(now))} />
      <View style={styles.marks}>
        <ThemedText type="heading" style={styles.center}>
          {t.today.focus(clockText(day.focus))}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {t.today.dip(clockText(day.dip))}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {t.today.secondWind(clockText(day.secondWind))}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {t.today.bed(clockText(day.bed))}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  part: { alignItems: 'center', gap: 16, width: '100%' },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  marks: { gap: 6, alignItems: 'center' },
  upButton: {
    width: 168,
    height: 168,
    borderRadius: 84,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
  },
  pressed: { transform: [{ scale: 0.95 }] },
});
