import { useCallback, useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chips } from '@/components/choice';
import { Icon } from '@/components/icon';
import { Panel, PanelTitle } from '@/components/panel';
import { PressScale } from '@/components/press-scale';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { UndoBar } from '@/components/undo-bar';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTabBarInset, useWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';
import { formatDate, weekdayOf } from '@/lib/dates';

import { OFTEN_CHOICES, progress, type Chore, type HomeData } from '../domain';
import { choreAdd, choreDone, choreLater, choreRemove, homeRestore, useHome } from './use-home';

type Home = ReturnType<typeof useHome>;
type Often = `${(typeof OFTEN_CHOICES)[number]}`;
const OFTEN_KEYS = OFTEN_CHOICES.map((n): Often => `${n}`);

/** Three numbers on the hero colour: done this week, the daily streak, what comes next. */
function Summary({ h }: { h: Home }) {
  const { t } = useStrings();
  const theme = useTheme();
  const c = t.homeChores;
  const nextDay = h.next ? (t.homeChores.shortDays[weekdayOf(h.next.date)] ?? '') : '—';
  const items = [
    { label: c.thisWeek, value: String(h.weekDone), sub: c.choresDone },
    ...(h.daily ? [{ label: h.daily.name, value: c.days(h.dailyStreak), sub: c.every(1) }] : []),
    {
      label: c.next,
      value: nextDay,
      sub: h.next ? h.next.chores.map((x) => x.name).join(', ') : c.nothingPlanned,
    },
  ];
  return (
    <View style={[styles.hero, { backgroundColor: theme.hero }]}>
      {items.map((item) => (
        <View
          key={item.label}
          style={styles.heroItem}
          accessible
          accessibilityLabel={`${item.label}: ${item.value}, ${item.sub}`}
        >
          <ThemedText type="label" style={{ color: theme.heroMuted }} numberOfLines={1}>
            {item.label}
          </ThemedText>
          <ThemedText style={[styles.heroValue, { color: theme.heroInk }]} numberOfLines={1}>
            {item.value}
          </ThemedText>
          <ThemedText type="label" style={{ color: theme.heroMuted }} numberOfLines={2}>
            {item.sub}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

function AddChore({ onClose }: { onClose?: () => void }) {
  const { t } = useStrings();
  const theme = useTheme();
  const [name, setName] = useState('');
  const [often, setOften] = useState<Often>('7');
  const every = t.homeChores.every;
  const labels: Record<Often, string> = {
    '1': every(1),
    '3': every(3),
    '4': every(4),
    '7': every(7),
    '14': every(14),
    '30': every(30),
  };
  const save = () => {
    if (!name.trim()) return;
    void choreAdd(name, Number(often));
    setName('');
    onClose?.();
  };
  return (
    <Panel>
      <PanelTitle icon="plus">{t.homeChores.newTask}</PanelTitle>
      <TextInput
        accessibilityLabel={t.homeChores.taskLabel}
        placeholder={t.homeChores.taskPlaceholder}
        placeholderTextColor={theme.textSecondary}
        value={name}
        onChangeText={setName}
        onSubmitEditing={save}
        maxLength={60}
        style={[
          styles.input,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: withAlpha(theme.backgroundElement, 0.62),
          },
        ]}
      />
      <ThemedText style={styles.strong}>{t.homeChores.howOften}</ThemedText>
      <Chips
        options={OFTEN_KEYS}
        labels={labels}
        selected={often}
        onPick={(k) => k && setOften(k)}
      />
      <View style={styles.row}>
        <PressScale
          accessibilityRole="button"
          onPress={save}
          disabled={!name.trim()}
          style={[
            styles.primary,
            { backgroundColor: theme.accent, opacity: name.trim() ? 1 : 0.5 },
          ]}
        >
          <ThemedText style={[styles.strong, { color: theme.onAccent }]}>
            {t.homeChores.save}
          </ThemedText>
        </PressScale>
        {onClose ? (
          <PressScale
            accessibilityRole="button"
            onPress={onClose}
            style={[styles.secondary, { borderColor: theme.border }]}
          >
            <ThemedText style={styles.strong}>{t.homeChores.cancel}</ThemedText>
          </PressScale>
        ) : null}
      </View>
    </Panel>
  );
}

function DueList({
  h,
  onDone,
  stretch,
}: {
  h: Home;
  onDone: (c: Chore) => void;
  stretch?: boolean;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle
        icon="check"
        right={
          <ThemedText type="label" themeColor="textSecondary">
            {t.homeChores.oneAtATime}
          </ThemedText>
        }
      >
        {t.homeChores.today}
      </PanelTitle>
      {h.due.length === 0 ? (
        <View style={[styles.allDone, { backgroundColor: withAlpha(theme.accent, 0.12) }]}>
          <Icon name="check" size={20} color={theme.accent} />
          <ThemedText style={styles.flex}>{t.homeChores.allDone}</ThemedText>
        </View>
      ) : null}
      {h.due.map((c) => (
        <View
          key={c.id}
          style={[styles.dueRow, { backgroundColor: withAlpha(theme.backgroundElement, 0.62) }]}
        >
          <View style={[styles.badge, { backgroundColor: theme.background }]}>
            <Icon name={c.icon} size={20} color={theme.accent} />
          </View>
          <View style={styles.flex}>
            <ThemedText style={styles.strong} numberOfLines={1}>
              {c.name}
            </ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {t.homeChores.every(c.everyDays)}
            </ThemedText>
          </View>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={`${t.homeChores.later}: ${c.name}`}
            onPress={() => void choreLater(c.id)}
            style={[styles.small, { borderColor: theme.border }]}
          >
            <ThemedText type="label">{t.homeChores.later}</ThemedText>
          </PressScale>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={`${t.homeChores.done}: ${c.name}`}
            onPress={() => onDone(c)}
            style={[styles.small, { backgroundColor: theme.accent, borderColor: theme.accent }]}
          >
            <ThemedText type="label" style={[styles.strong, { color: theme.onAccent }]}>
              {t.homeChores.done}
            </ThemedText>
          </PressScale>
        </View>
      ))}
    </Panel>
  );
}

function WeekPlan({ h, stretch }: { h: Home; stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle
        icon="calendar"
        right={
          <ThemedText type="label" themeColor="textSecondary">
            {t.homeChores.maxPerDay}
          </ThemedText>
        }
      >
        {t.homeChores.week}
      </PanelTitle>
      <View style={styles.week}>
        {h.plan.map((d, i) => (
          <View
            key={d.date}
            accessible
            accessibilityLabel={`${formatDate(d.date)}: ${d.chores.map((c) => c.name).join(', ') || '—'}`}
            style={[
              styles.day,
              i === 0
                ? { backgroundColor: theme.accent }
                : { backgroundColor: withAlpha(theme.backgroundElement, 0.62) },
            ]}
          >
            <ThemedText type="label" style={[styles.strong, i === 0 && { color: theme.onAccent }]}>
              {t.homeChores.shortDays[weekdayOf(d.date)]}
            </ThemedText>
            {d.chores.map((c) => (
              <Icon
                key={c.id}
                name={c.icon}
                size={18}
                color={i === 0 ? theme.onAccent : theme.accent}
              />
            ))}
          </View>
        ))}
      </View>
      <ThemedText type="label" themeColor="textSecondary">
        {t.homeChores.weekNote}
      </ThemedText>
    </Panel>
  );
}

function AllChores({
  h,
  onDone,
  stretch,
}: {
  h: Home;
  onDone: (c: Chore) => void;
  stretch?: boolean;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  if (h.home.chores.length === 0) return null;
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle
        icon="home"
        right={
          <ThemedText type="label" themeColor="textSecondary">
            {t.homeChores.tapToMark}
          </ThemedText>
        }
      >
        {t.homeChores.all}
      </PanelTitle>
      {h.home.chores.map((c) => {
        const p = progress(c, h.today);
        return (
          <View key={c.id} style={[styles.choreRow, { borderTopColor: theme.border }]}>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel={`${t.homeChores.done}: ${c.name}`}
              onPress={() => onDone(c)}
              style={styles.choreMain}
            >
              <Icon name={c.icon} size={20} color={theme.textSecondary} />
              <View style={styles.flex}>
                <ThemedText numberOfLines={1}>{c.name}</ThemedText>
                <ThemedText type="label" themeColor="textSecondary" numberOfLines={1}>
                  {`${t.homeChores.every(c.everyDays)} · ${c.lastDone ? t.homeChores.lastDone(formatDate(c.lastDone)) : t.homeChores.neverDone}`}
                </ThemedText>
                <View style={[styles.track, { backgroundColor: theme.border }]}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${p * 100}%`,
                        backgroundColor: p >= 1 ? theme.accent : theme.tint3,
                      },
                    ]}
                  />
                </View>
              </View>
            </PressScale>
            <PressScale
              accessibilityRole="button"
              accessibilityLabel={t.homeChores.remove(c.name)}
              onPress={() => void choreRemove(c.id)}
              style={styles.remove}
            >
              <Icon name="bin" size={16} color={theme.textSecondary} />
            </PressScale>
          </View>
        );
      })}
    </Panel>
  );
}

function Rhythm({ empty, stretch }: { empty: boolean; stretch?: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <View
      style={[
        styles.tip,
        { backgroundColor: withAlpha(theme.backgroundElement, 0.62) },
        stretch && styles.grow,
      ]}
    >
      <Icon name="sparkle" size={20} color={theme.accent} />
      <View style={[styles.flex, styles.gap]}>
        <ThemedText style={styles.strong}>{t.homeChores.rhythmTitle}</ThemedText>
        <ThemedText themeColor="textSecondary">{t.homeChores.rhythmBody}</ThemedText>
        {empty ? (
          <PressScale
            accessibilityRole="button"
            onPress={() => {
              void (async () => {
                for (const s of t.homeChores.suggestions) await choreAdd(s.name, s.everyDays);
              })();
            }}
            style={[styles.secondary, { borderColor: theme.border, alignSelf: 'flex-start' }]}
          >
            <ThemedText style={styles.strong}>{t.homeChores.addSuggestions}</ThemedText>
          </PressScale>
        ) : null}
      </View>
    </View>
  );
}

/** Home (spec 017), as in the prototype: what is due, the week, every chore. */
export function HomeScreen() {
  const { t } = useStrings();
  const theme = useTheme();
  const h = useHome();
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const barInset = useTabBarInset();
  const [adding, setAdding] = useState(false);
  const [undo, setUndo] = useState<{ previous: HomeData; name: string } | null>(null);
  const dismiss = useCallback(() => setUndo(null), []);

  const done = (c: Chore) => {
    setUndo({ previous: h.home, name: c.name });
    void choreDone(c.id);
  };
  const empty = h.home.chores.length === 0;

  let body: ReactNode;
  if (!h.loaded) body = null;
  else if (!wide) {
    body = (
      <>
        {adding ? (
          <AddChore onClose={() => setAdding(false)} />
        ) : (
          <PressScale
            accessibilityRole="button"
            onPress={() => setAdding(true)}
            style={[styles.addButton, { backgroundColor: theme.accent }]}
          >
            <Icon name="plus" size={18} color={theme.onAccent} />
            <ThemedText style={[styles.strong, { color: theme.onAccent }]}>
              {t.homeChores.add}
            </ThemedText>
          </PressScale>
        )}
        {empty ? null : <Summary h={h} />}
        {empty ? null : <DueList h={h} onDone={done} />}
        {empty ? null : <WeekPlan h={h} />}
        <AllChores h={h} onDone={done} />
        <Rhythm empty={empty} />
      </>
    );
  } else {
    const columns: ReactNode[][] = [
      [<DueList key="due" h={h} onDone={done} />, <Rhythm key="r" empty={false} stretch />],
      [<AllChores key="all" h={h} onDone={done} stretch />],
    ];
    body = (
      <View style={styles.desk}>
        <View style={styles.deskRow}>
          <View style={[styles.two, styles.stack]}>
            {empty ? (
              <Rhythm empty stretch />
            ) : (
              <>
                <Summary h={h} />
                <WeekPlan h={h} stretch />
              </>
            )}
          </View>
          <View style={styles.one}>
            <AddChore />
          </View>
        </View>
        {empty ? null : (
          <View style={styles.deskRow}>
            {columns.map((column, i) => (
              <View key={i} style={styles.column}>
                {column}
              </View>
            ))}
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.fill}>
      <Screen
        title={t.homeChores.title}
        subtitle={h.loaded ? t.homeChores.subtitle(h.due.length) : undefined}
        tint="tint2"
      >
        {body}
      </Screen>
      {undo ? (
        <View
          style={[styles.undo, { bottom: insets.bottom + barInset + Spacing.three }]}
          pointerEvents="box-none"
        >
          <UndoBar
            message={t.homeChores.markedDone(undo.name)}
            undoLabel={t.homeChores.undo}
            onUndo={() => {
              void homeRestore(undo.previous);
              setUndo(null);
            }}
            onDismiss={dismiss}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flex: { flex: 1 },
  gap: { gap: 6 },
  grow: { flexGrow: 1 },
  strong: { fontWeight: 600 },
  row: { flexDirection: 'row', gap: 8 },
  hero: { borderRadius: 30, padding: 18, flexDirection: 'row', gap: 10 },
  heroItem: { flex: 1, gap: 2, minWidth: 0 },
  heroValue: { fontSize: 26, lineHeight: 32, fontWeight: 700, fontVariant: ['tabular-nums'] },
  input: { height: 50, borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  primary: {
    flex: 1,
    height: 48,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    height: 52,
    borderRadius: 22,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allDone: { flexDirection: 'row', gap: 10, alignItems: 'center', borderRadius: 22, padding: 14 },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 22, padding: 12 },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
  },
  week: { flexDirection: 'row', gap: 6, flexGrow: 1 },
  day: {
    flex: 1,
    minHeight: 84,
    borderRadius: 16,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 6,
  },
  choreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    minHeight: 58,
  },
  choreMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 6 },
  bar: { height: 4, borderRadius: 2 },
  remove: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  tip: { flexDirection: 'row', gap: 12, borderRadius: 26, padding: 16 },
  desk: { gap: 14 },
  deskRow: { flexDirection: 'row', gap: 14, alignItems: 'stretch' },
  one: { flex: 1, minWidth: 0 },
  two: { flex: 2, minWidth: 0 },
  column: { flex: 1, gap: 14, minWidth: 0 },
  stack: { gap: 14 },
  undo: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    alignSelf: 'center',
    maxWidth: MaxContentWidth,
  },
});
