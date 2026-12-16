import { StyleSheet, View } from 'react-native';

import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { PHASES } from '@/features/cycle/domain';
import { CycleWheel, usePhaseColors } from '@/features/cycle/ui/cycle-wheel';
import { useCycle } from '@/features/cycle/ui/use-cycle';
import { useStrings } from '@/features/language/ui/use-strings';

import { Legend, PartLink, SetUpNote, partStyles } from './part-bits';

/** Cycle: today's day and phase on the wheel; faded with a set-up note until it is set up. */
export function CyclePart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const colors = usePhaseColors();
  const cycle = useCycle();
  const now = cycle.has ? cycle.now : null;
  const phase = now ? t.cycle.phases[now.phase] : '';
  const until = now ? (now.late ? t.cycle.late : t.cycle.untilPeriod(now.untilPeriod)) : '';
  const legend = PHASES.map((p) => ({ name: t.cycle.phases[p], color: colors[p] }));

  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <View
          accessible
          accessibilityLabel={now ? t.cycle.wheelLabel(now.day, phase, until) : t.today.cycle.title}
        >
          <CycleWheel size={250} length={cycle.length} day={now?.day ?? null}>
            <ThemedText type="label" themeColor="textSecondary">
              {t.today.cycle.day}
            </ThemedText>
            <ThemedText style={styles.day}>{now ? String(now.day) : '—'}</ThemedText>
            <ThemedText style={styles.title}>{now ? phase : t.today.cycle.title}</ThemedText>
          </CycleWheel>
        </View>
      </RiseIn>
      {now ? (
        <RiseIn active={active} delay={80}>
          <ThemedText style={styles.until}>{until}</ThemedText>
        </RiseIn>
      ) : null}
      <RiseIn active={active} delay={120}>
        <Legend items={legend} />
      </RiseIn>
      <RiseIn active={active} delay={180}>
        {now ? (
          <PartLink label={t.today.cycle.whole} href="/body?section=cycle" icon="drop" />
        ) : (
          <SetUpNote
            text={t.today.cycle.setUpText}
            action={t.today.cycle.action}
            href="/body?section=cycle"
          />
        )}
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  day: { fontSize: 56, lineHeight: 62, fontWeight: 700, letterSpacing: -2 },
  title: { fontSize: 16, fontWeight: 600 },
  until: { fontSize: 21, lineHeight: 28, fontWeight: 700, textAlign: 'center' },
});
