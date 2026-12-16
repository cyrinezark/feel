import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CheckChips, Chips, Stepper } from '@/components/choice';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { CYCLE_ANSWERS, clampCycleLength, type CycleAnswer } from '@/features/profile/domain';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, parseDate, todayIso } from '@/lib/dates';

import { PHASES, SYMPTOMS } from '../domain';
import { CycleWheel, usePhaseColors } from './cycle-wheel';
import {
  periodStartedToday,
  saveCycleSetUp,
  toggleSymptomToday,
  undoPeriodStart,
  useCycle,
} from './use-cycle';

/** Body › Cycle: where you are, the period button, the phase, today's symptoms, past cycles. */
export function CycleSection() {
  const { t } = useStrings();
  const c = t.cycle;
  const theme = useTheme();
  const colors = usePhaseColors();
  const cycle = useCycle();
  const [editing, setEditing] = useState(false);

  if (!cycle.loaded) return null;
  if (editing || !cycle.has || cycle.last === null) {
    return <CycleSetUp onDone={() => setEditing(false)} />;
  }

  const now = cycle.now;
  const phase = now ? c.phases[now.phase] : '';
  const until = now ? (now.late ? c.late : c.untilPeriod(now.untilPeriod)) : '';
  const past = cycle.past.slice(0, 6);
  const longest = Math.max(...past.map((p) => p.length), cycle.length);

  return (
    <View style={styles.list}>
      <RiseIn>
        <Card style={styles.center}>
          <View accessible accessibilityLabel={now ? c.wheelLabel(now.day, phase, until) : ''}>
            <CycleWheel size={260} length={cycle.length} day={now?.day ?? null}>
              <ThemedText style={styles.day}>{now ? c.day(now.day) : '—'}</ThemedText>
              <ThemedText themeColor="accent" style={styles.phase}>
                {phase}
              </ThemedText>
            </CycleWheel>
          </View>
          <ThemedText style={styles.until}>{until}</ThemedText>
          <View style={styles.legend}>
            {PHASES.map((p) => (
              <View key={p} style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: colors[p] }]} />
                <ThemedText type="label" themeColor="textSecondary">
                  {c.phases[p]}
                </ThemedText>
              </View>
            ))}
          </View>
          <ThemedText type="label" themeColor="textSecondary" style={styles.centerText}>
            {`${c.usual(cycle.usual)}${cycle.learned ? ` ${c.learned(cycle.learned)}` : ''}`}
          </ThemedText>
          {cycle.startedToday ? (
            <Button title={c.startedToday} onPress={() => void undoPeriodStart(cycle.starts)} />
          ) : (
            <Button
              title={c.started}
              variant="primary"
              onPress={() => void periodStartedToday(cycle.last)}
            />
          )}
        </Card>
      </RiseIn>

      {now ? (
        <RiseIn delay={80}>
          <Card>
            <View style={styles.titleRow}>
              <ThemedText type="heading">{c.phaseTitle(phase)}</ThemedText>
              <Button title={c.edit} onPress={() => setEditing(true)} />
            </View>
            <ThemedText>
              <ThemedText style={styles.bold}>{`${c.mayFeel}: `}</ThemedText>
              {c.advice[now.phase].feel}
            </ThemedText>
            <ThemedText>
              <ThemedText style={styles.bold}>{`${c.eat}: `}</ThemedText>
              {c.advice[now.phase].eat}
            </ThemedText>
            <ThemedText>
              <ThemedText style={styles.bold}>{`${c.move}: `}</ThemedText>
              {c.advice[now.phase].move}
            </ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {c.adviceNote}
            </ThemedText>
          </Card>
        </RiseIn>
      ) : null}

      <RiseIn delay={160}>
        <Card>
          <ThemedText type="heading">{c.todayTitle(formatDate(todayIso()))}</ThemedText>
          <CheckChips
            options={SYMPTOMS}
            labels={c.symptoms}
            selected={cycle.symptomsToday}
            onToggle={(s) => void toggleSymptomToday(s)}
          />
        </Card>
      </RiseIn>

      <RiseIn delay={240}>
        <Card>
          <ThemedText type="heading">{c.pastTitle}</ThemedText>
          {past.length === 0 ? (
            <ThemedText themeColor="textSecondary">{c.pastEmpty}</ThemedText>
          ) : (
            past.map((p) => (
              <View key={p.start} style={styles.pastRow}>
                <ThemedText type="label" style={styles.pastDate}>
                  {formatDate(p.start)}
                </ThemedText>
                <View style={[styles.bar, { backgroundColor: theme.track }]}>
                  <View
                    style={[
                      styles.barFill,
                      { backgroundColor: theme.accent, width: `${(p.length / longest) * 100}%` },
                    ]}
                  />
                </View>
                <ThemedText type="label" style={styles.pastLength}>
                  {t.onboarding.days(p.length)}
                </ThemedText>
              </View>
            ))
          )}
        </Card>
      </RiseIn>
    </View>
  );
}

/** The two answers needed for the cycle: do you have one, usual length and last start. */
function CycleSetUp({ onDone }: { onDone: () => void }) {
  const { t } = useStrings();
  const o = t.onboarding;
  const theme = useTheme();
  const cycle = useCycle();
  const [answer, setAnswer] = useState<CycleAnswer | null>(cycle.answer);
  const [length, setLength] = useState(cycle.usual);
  const [text, setText] = useState(cycle.last ? formatDate(cycle.last) : '');
  const date = parseDate(text);
  const has = answer === 'yes' || answer === 'irregular';

  return (
    <Card>
      <ThemedText type="heading">{t.cycle.setUpTitle}</ThemedText>
      <ThemedText themeColor="textSecondary">{t.cycle.setUpText}</ThemedText>
      <ThemedText style={styles.bold}>{o.cycleQ}</ThemedText>
      <Chips options={CYCLE_ANSWERS} labels={o.cycleOptions} selected={answer} onPick={setAnswer} />
      {has ? (
        <>
          <View style={styles.titleRow}>
            <ThemedText style={styles.bold}>{o.usualLength}</ThemedText>
            <Stepper
              value={o.days(length)}
              less={o.shorter}
              more={o.longer}
              onLess={() => setLength((l) => clampCycleLength(l - 1))}
              onMore={() => setLength((l) => clampCycleLength(l + 1))}
            />
          </View>
          <ThemedText style={styles.bold}>{o.lastPeriod}</ThemedText>
          <TextInput
            accessibilityLabel={o.lastPeriod}
            value={text}
            onChangeText={setText}
            placeholder={o.datePlaceholder}
            placeholderTextColor={theme.textSecondary}
            keyboardType="numbers-and-punctuation"
            style={[
              styles.field,
              { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
            ]}
          />
          {text.trim() !== '' && date === null ? (
            <ThemedText type="label" themeColor="accent">
              {o.badDate}
            </ThemedText>
          ) : null}
        </>
      ) : null}
      <PressScale
        accessibilityRole="button"
        onPress={() => {
          if (has && date === null) return;
          saveCycleSetUp(answer, length, has ? date : null)
            .then(onDone)
            .catch(() => console.warn('Cycle could not be saved.'));
        }}
        style={[styles.save, { backgroundColor: theme.accent }]}
      >
        <ThemedText style={[styles.bold, { color: theme.onAccent }]}>{t.cycle.save}</ThemedText>
      </PressScale>
    </Card>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  center: { alignItems: 'center' },
  centerText: { textAlign: 'center' },
  day: { fontSize: 44, lineHeight: 50, fontWeight: 700, letterSpacing: -1 },
  phase: { fontSize: 17, fontWeight: 600 },
  until: { fontSize: 20, fontWeight: 700, textAlign: 'center' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  bold: { fontWeight: 600 },
  pastRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pastDate: { width: 92 },
  pastLength: { width: 64, textAlign: 'right' },
  bar: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  field: { height: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 16, fontSize: 17 },
  save: { minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
