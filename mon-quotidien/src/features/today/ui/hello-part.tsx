import { StyleSheet, View } from 'react-native';

import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';

import { dayEnergy, dayShare, greetingFor } from '../domain';
import { clockText } from './clock';
import { EnergyCurve } from './energy-curve';
import { UpButton } from './up-button';
import { clearUp, markUp, minutesNow } from './use-today';

interface HelloPartProps {
  now: Date;
  wake: number | null;
}

/** Hello: greeting, the time, "I'm up"; once up, the shape of the day. */
export function HelloPart({ now, wake }: HelloPartProps) {
  const { t } = useStrings();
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
        <UpButton
          label={t.today.up}
          onUp={() => {
            markUp().catch(() => console.warn('Wake time could not be saved.'));
          }}
        />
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
      <RiseIn style={styles.row}>
        <ThemedText themeColor="textSecondary">{t.today.upAt(clockText(wake))}</ThemedText>
        <PressScale
          accessibilityRole="button"
          hitSlop={10}
          onPress={() => {
            clearUp().catch(() => console.warn('Wake time could not be cleared.'));
          }}
        >
          <ThemedText themeColor="accent">{t.today.notYet}</ThemedText>
        </PressScale>
      </RiseIn>
      <RiseIn delay={120} style={styles.curve}>
        <EnergyCurve share={dayShare(wake, minutesNow(now))} />
      </RiseIn>
      <RiseIn delay={260} style={styles.marks}>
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
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  part: { alignItems: 'center', gap: 16, width: '100%' },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  marks: { gap: 6, alignItems: 'center' },
  curve: { width: '100%', alignItems: 'center' },
});
