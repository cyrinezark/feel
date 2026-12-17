import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { CheckChips } from '@/components/choice';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { DepthSwitch } from '@/features/profile/ui/depth-switch';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useTheme } from '@/hooks/use-theme';

import {
  changeWeight,
  formatKg,
  toggleDay,
  toggleDone,
  updateSession,
  type Session,
} from '../domain';
import { changeGym, newId, useGym } from './use-gym';

const DAY_KEYS = ['0', '1', '2', '3', '4', '5', '6'] as const;
type DayKey = (typeof DAY_KEYS)[number];

/**
 * Body › Gym: the week, "I trained today" and gym days. Sessions with their weights only in
 * detailed mode (spec 033).
 */
export function GymSection() {
  const { t } = useStrings();
  const g = t.gym;
  const theme = useTheme();
  const { gym, loaded, today, week, count, month } = useGym();
  const { detailed } = useProfile();
  const withSessions = detailed('gym');
  if (!loaded) return null;

  const trainedToday = gym.done.includes(today);
  const [mon, tue, wed, thu, fri, sat, sun] = t.onboarding.dayNames;
  const dayLabels: Record<DayKey, string> = {
    '0': mon,
    '1': tue,
    '2': wed,
    '3': thu,
    '4': fri,
    '5': sat,
    '6': sun,
  };

  return (
    <View style={styles.list}>
      <RiseIn>
        <Card>
          <View style={styles.stats}>
            <Stat
              label={g.thisWeek}
              value={
                count.planned > 0 ? g.ofPlanned(count.done, count.planned) : String(count.done)
              }
            />
            <Stat label={g.month} value={String(month)} />
          </View>
          <View style={styles.week}>
            {week.map(({ date, mark }, i) => {
              const done = mark === 'done';
              const future = date > today;
              return (
                <View key={date} style={styles.weekDay}>
                  <ThemedText type="label" themeColor="textSecondary">
                    {t.onboarding.dayNames[i]?.slice(0, 1)}
                  </ThemedText>
                  <PressScale
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done, disabled: future }}
                    accessibilityLabel={g.markDay(g.weekdays[i] ?? '', done)}
                    disabled={future}
                    onPress={() => void changeGym((x) => toggleDone(x, date))}
                    style={[
                      styles.mark,
                      done
                        ? { backgroundColor: theme.accent }
                        : mark === 'planned'
                          ? [styles.dashed, { borderColor: theme.accent }]
                          : { backgroundColor: theme.track },
                      date === today && styles.today,
                    ]}
                  >
                    {done ? <Icon name="check" size={18} color={theme.onAccent} /> : null}
                  </PressScale>
                </View>
              );
            })}
          </View>
          <Button
            title={trainedToday ? g.trainedTodayDone : g.trainedToday}
            variant={trainedToday ? 'plain' : 'primary'}
            onPress={() => void changeGym((x) => toggleDone(x, today))}
          />
        </Card>
      </RiseIn>

      <RiseIn delay={80}>
        <Card>
          <ThemedText type="heading">{g.days}</ThemedText>
          <ThemedText themeColor="textSecondary">{g.daysHint}</ThemedText>
          <CheckChips
            options={DAY_KEYS}
            labels={dayLabels}
            selected={DAY_KEYS.filter((_, i) => gym.days[i])}
            onToggle={(k) => void changeGym((x) => toggleDay(x, Number(k)))}
          />
        </Card>
      </RiseIn>

      {withSessions ? (
        <RiseIn delay={160} style={styles.list}>
          <View style={styles.titleRow}>
            <ThemedText type="heading">{g.sessions}</ThemedText>
            <Button
              title={g.newSession}
              onPress={() =>
                void changeGym((x) => ({
                  ...x,
                  sessions: [...x.sessions, { id: newId(), name: g.newSessionName, exercises: [] }],
                }))
              }
            />
          </View>
          {gym.sessions.length === 0 ? (
            <ThemedText themeColor="textSecondary">{g.noSessions}</ThemedText>
          ) : (
            gym.sessions.map((session) => <SessionCard key={session.id} session={session} />)
          )}
        </RiseIn>
      ) : null}
      <DepthSwitch part="gym" />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
    </View>
  );
}

/** One session: its exercises with − and + on the weight; edit mode to rename, add, remove. */
function SessionCard({ session }: { session: Session }) {
  const { t } = useStrings();
  const g = t.gym;
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [exercise, setExercise] = useState('');
  const change = (fn: (s: Session) => Session) =>
    void changeGym((x) => updateSession(x, session.id, fn));
  const input = [styles.input, { color: theme.text, borderColor: theme.border }];

  return (
    <Card>
      <PressScale
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        style={styles.titleRow}
      >
        <View style={styles.grow}>
          <ThemedText type="heading">{session.name}</ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {session.exercises.map((e) => e.name).join(' · ') || g.noSessions}
          </ThemedText>
        </View>
        <ThemedText themeColor="textSecondary">{open ? '▴' : '▾'}</ThemedText>
      </PressScale>
      {open ? (
        <View style={styles.list}>
          {editing ? (
            <TextInput
              accessibilityLabel={g.sessionName}
              value={session.name}
              onChangeText={(name) => change((s) => ({ ...s, name: name.slice(0, 60) }))}
              style={input}
            />
          ) : null}
          {session.exercises.map((e) => (
            <View key={e.id} style={styles.exercise}>
              {editing ? (
                <PressScale
                  accessibilityRole="button"
                  accessibilityLabel={t.common.removeNamed(e.name)}
                  hitSlop={8}
                  onPress={() =>
                    change((s) => ({ ...s, exercises: s.exercises.filter((x) => x.id !== e.id) }))
                  }
                >
                  <ThemedText themeColor="accent">✕</ThemedText>
                </PressScale>
              ) : null}
              <View style={styles.grow}>
                <ThemedText style={styles.bold}>{e.name}</ThemedText>
                <ThemedText type="label" themeColor="textSecondary">
                  {g.setsReps(e.sets, e.reps)}
                </ThemedText>
              </View>
              <Round
                label={`${g.less}, ${e.name}`}
                text="−"
                onPress={() =>
                  change((s) => ({
                    ...s,
                    exercises: s.exercises.map((x) =>
                      x.id === e.id ? { ...x, grams: changeWeight(x.grams, -1) } : x,
                    ),
                  }))
                }
              />
              <ThemedText style={styles.kg}>{formatKg(e.grams)}</ThemedText>
              <Round
                label={`${g.more}, ${e.name}`}
                text="+"
                onPress={() =>
                  change((s) => ({
                    ...s,
                    exercises: s.exercises.map((x) =>
                      x.id === e.id ? { ...x, grams: changeWeight(x.grams, 1) } : x,
                    ),
                  }))
                }
              />
            </View>
          ))}
          {editing ? (
            <>
              <View style={styles.exercise}>
                <TextInput
                  accessibilityLabel={g.exercise}
                  placeholder={g.newExercise}
                  placeholderTextColor={theme.textSecondary}
                  value={exercise}
                  onChangeText={setExercise}
                  style={[input, styles.grow]}
                />
                <Button
                  title={g.addExercise}
                  onPress={() => {
                    const name = exercise.trim();
                    if (name === '') return;
                    change((s) => ({
                      ...s,
                      exercises: [
                        ...s.exercises,
                        { id: newId(), name, sets: 3, reps: 10, grams: 0 },
                      ],
                    }));
                    setExercise('');
                  }}
                />
              </View>
              <Button
                title={g.deleteSession}
                onPress={() =>
                  void changeGym((x) => ({
                    ...x,
                    sessions: x.sessions.filter((s) => s.id !== session.id),
                  }))
                }
              />
            </>
          ) : null}
          <View style={styles.end}>
            <Button title={editing ? g.done : g.edit} onPress={() => setEditing((v) => !v)} />
          </View>
        </View>
      ) : null}
    </Card>
  );
}

function Round({ label, text, onPress }: { label: string; text: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      depth={0.88}
      style={[styles.round, { borderColor: theme.border }]}
    >
      <ThemedText style={styles.bold}>{text}</ThemedText>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, gap: 2 },
  statValue: { fontSize: 26, lineHeight: 32, fontWeight: 700, fontVariant: ['tabular-nums'] },
  week: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  weekDay: { alignItems: 'center', gap: 6 },
  mark: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dashed: { borderWidth: 2, borderStyle: 'dashed' },
  today: { transform: [{ scale: 1.15 }] },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  grow: { flex: 1 },
  bold: { fontWeight: 600 },
  exercise: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kg: { minWidth: 66, textAlign: 'center', fontWeight: 700, fontVariant: ['tabular-nums'] },
  round: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { minHeight: 44, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, fontSize: 17 },
  end: { alignItems: 'flex-end' },
});
