import { StyleSheet, View } from 'react-native';

import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';

import { dayEnergy, dayShare, greetingFor } from '../domain';
import { clockText } from './clock';
import { EnergyCurve } from './energy-curve';
import { PartLink, partStyles } from './part-bits';
import { UpButton } from './up-button';
import { clearUp, markUp, minutesNow } from './use-today';

interface HelloPartProps {
  now: Date;
  wake: number | null;
  /** Usual wake-up from the first-launch questions: the day's shape before "I'm up". */
  usualWake: number;
  name: string;
  active: boolean;
}

/** Hello: greeting, the big clock, the shape of the day, and "I'm up". */
export function HelloPart({ now, wake, usualWake, name, active }: HelloPartProps) {
  const { t } = useStrings();
  const up = wake !== null;
  const start = wake ?? minutesNow(now);
  const day = dayEnergy(wake ?? usualWake);
  const greeting = t.today.greeting[greetingFor(now.getHours())];
  const marks = [
    { label: t.today.bestFocus, time: clockText(day.focus) },
    { label: t.today.energyDip, time: clockText(day.dip) },
    { label: t.today.bedBy, time: clockText(day.bed) },
  ];

  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <ThemedText themeColor="textSecondary" style={styles.over} accessibilityRole="header">
          {up ? t.today.upAtLabel : name ? t.greetingWithName(greeting, name) : greeting}
        </ThemedText>
      </RiseIn>
      <RiseIn active={active} delay={80}>
        <ThemedText style={styles.clock} numberOfLines={1} adjustsFontSizeToFit>
          {clockText(start)}
        </ThemedText>
      </RiseIn>
      <RiseIn active={active} delay={160} style={[styles.curve, !up && styles.faded]}>
        <EnergyCurve share={up ? dayShare(start, minutesNow(now)) : 0} />
      </RiseIn>
      <RiseIn active={active} delay={240} style={styles.marks}>
        <View
          accessible
          accessibilityLabel={t.today.energyLabel(
            marks[0]?.time ?? '',
            marks[1]?.time ?? '',
            marks[2]?.time ?? '',
          )}
          style={styles.marksRow}
        >
          {marks.map((mark) => (
            <View key={mark.label} style={styles.mark}>
              <ThemedText type="label" themeColor="textSecondary">
                {mark.label}
              </ThemedText>
              <ThemedText style={styles.markTime}>{mark.time}</ThemedText>
            </View>
          ))}
        </View>
      </RiseIn>
      {up ? (
        <RiseIn active={active} delay={320}>
          <PressScale
            accessibilityRole="button"
            hitSlop={10}
            onPress={() => {
              clearUp().catch(() => console.warn('Wake time could not be cleared.'));
            }}
          >
            <ThemedText themeColor="textSecondary">{t.today.notYet}</ThemedText>
          </PressScale>
        </RiseIn>
      ) : (
        <RiseIn active={active} delay={320}>
          <UpButton
            label={t.today.up}
            onUp={() => {
              markUp().catch(() => console.warn('Wake time could not be saved.'));
            }}
          />
        </RiseIn>
      )}
      <RiseIn active={active} delay={400}>
        <PartLink label={t.today.sleepLink} href="/body?section=sleep" icon="moon" />
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  over: { fontSize: 18, textAlign: 'center' },
  clock: {
    fontSize: 80,
    lineHeight: 88,
    fontWeight: 700,
    letterSpacing: -3,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  curve: { width: '100%', alignItems: 'center' },
  faded: { opacity: 0.4 },
  marks: { alignSelf: 'stretch' },
  marksRow: { flexDirection: 'row', justifyContent: 'space-around' },
  mark: { alignItems: 'center', gap: 2, flex: 1 },
  markTime: { fontSize: 20, lineHeight: 26, fontWeight: 700, fontVariant: ['tabular-nums'] },
});
