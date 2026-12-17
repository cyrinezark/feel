import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { MeButton } from '@/components/me-button';
import { Panel, PanelTitle, Tile } from '@/components/panel';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { useCycle } from '@/features/cycle/ui/use-cycle';
import { useGym } from '@/features/gym/ui/use-gym';
import { choreDone, useHome } from '@/features/home/ui/use-home';
import { share } from '@/features/food/domain';
import { MealTicks } from '@/features/food/ui/meal-ticks';
import { drink, useFood } from '@/features/food/ui/use-food';
import { useLeftToSpend } from '@/features/budget/ui/use-budget';
import { useStrings } from '@/features/language/ui/use-strings';
import { useHealth } from '@/features/health/ui/use-health';
import { planReason, useSleepPlan } from '@/features/sleep/ui/use-sleep-plan';
import { countTaken } from '@/features/meds/domain';
import { tickMed, useMeds } from '@/features/meds/ui/use-meds';
import { useProfile } from '@/features/profile/ui/use-profile';
import { SIDEBAR_WIDTH, useTabBarInset, useWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { mixColors, withAlpha } from '@/lib/colors';
import { formatDate, todayIso, weekdayOf } from '@/lib/dates';
import { formatCents } from '@/lib/money';

import { dayEnergy, dayNote, dayShare, greetingFor, MOOD_LEVELS } from '../domain';
import { clockText } from './clock';
import { EnergyCurve } from './energy-curve';
import { Face } from './mood-part';
import { markUp, minutesNow, nudgeUp, pickMood, useMood, useNow, useWake } from './use-today';

/**
 * Today on a computer, as in the design prototype: a header, the day's plan and three key
 * numbers, then three columns with everything else. Parts that are off are left out and the
 * rest fills the space. On a phone set to "list" (spec 033), the same parts in one column.
 */
export function TodayDesk() {
  const { t } = useStrings();
  const theme = useTheme();
  const now = useNow();
  const { profile, on } = useProfile();
  const { wake } = useWake();
  const mood = useMood();
  const today = todayIso();

  const name = profile.name.trim();
  const greeting = t.today.greeting[greetingFor(now.getHours())];
  const weekday = t.gym.weekdays[weekdayOf(today)] ?? '';

  const { width } = useWindowDimensions();
  const phone = !useWide();
  const insets = useSafeAreaInsets();
  const tabBarInset = useTabBarInset();
  const three = width - SIDEBAR_WIDTH >= 1050;
  const meds = on('meds') ? <MedsPanel key="meds" /> : null;
  const food = on('food') ? <FoodPanel key="food" /> : null;
  const moodPanel = on('mind') || on('meds') ? <MoodPanel key="mood" /> : null;
  const sleep = on('sleep') ? <SleepPanel key="sleep" /> : null;
  const home = on('home') ? <HomePanel key="home" /> : null;
  const cycle = on('cycle') ? <CyclePanel key="cycle" /> : null;
  const note = <NotePanel key="note" wake={wake} mood={mood} now={minutesNow(now)} />;
  // Three columns on a big screen, two on a small one; parts that are off leave no hole.
  const columns: ReactNode[][] = (
    phone
      ? [[moodPanel, meds, food, sleep, home, cycle, note]]
      : three
        ? [
            [meds, food],
            [moodPanel, sleep],
            [home, cycle, note],
          ]
        : [
            [meds, food, home],
            [moodPanel, sleep, cycle, note],
          ]
  )
    .map((column) => column.filter((card) => card !== null))
    .filter((column) => column.length > 0);

  return (
    <ScrollView
      style={{ backgroundColor: mixColors(theme.tint1, theme.background, 0.3) }}
      contentContainerStyle={[
        styles.page,
        phone && {
          paddingHorizontal: 16,
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + tabBarInset + 16,
        },
      ]}
    >
      {phone ? <MeButton /> : null}
      <RiseIn style={[styles.header, phone && styles.phoneHeader]}>
        <View style={styles.headerText}>
          <ThemedText style={[styles.h1, phone && styles.phoneH1]} accessibilityRole="header">
            {name ? t.greetingWithName(greeting, name) : greeting}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.dayLine}>
            {t.desk.dayLine(weekday, formatDate(today))}
          </ThemedText>
        </View>
        <PressScale
          accessibilityRole="link"
          onPress={() => router.navigate('/mind?log=1')}
          style={[styles.primary, { backgroundColor: theme.accent }]}
        >
          <Icon name="plus" size={18} color={theme.onAccent} />
          <ThemedText themeColor="onAccent" style={styles.bold}>
            {t.today.mood.happened}
          </ThemedText>
        </PressScale>
      </RiseIn>

      <View style={[styles.topRow, phone && styles.wrap]}>
        <RiseIn delay={40} style={phone ? styles.full : styles.heroSlot}>
          <Hero wake={wake} usual={profile.wake} />
        </RiseIn>
        <KeyNumbers mood={mood} />
      </View>

      <View style={styles.columns}>
        {columns.map((column, i) => (
          <RiseIn key={i} delay={80 + i * 40} style={styles.column}>
            {column.map((card, j) => (
              // The last card of each column stretches, so the columns end on one line.
              <View key={j} style={j === column.length - 1 ? styles.grow : undefined}>
                {card}
              </View>
            ))}
          </RiseIn>
        ))}
      </View>
    </ScrollView>
  );
}

/** The day's plan on the wine colour: when you got up, bed, wind-down and the energy dip. */
function Hero({ wake, usual }: { wake: number | null; usual: number }) {
  const { t } = useStrings();
  const theme = useTheme();
  const day = dayEnergy(wake ?? usual);
  const { plan } = useSleepPlan();
  const round = [styles.round, { borderColor: theme.heroLine }];

  return (
    <View style={[styles.hero, { backgroundColor: theme.hero }]}>
      <ThemedText style={[styles.small, { color: theme.heroMuted }]}>
        {wake === null ? t.today.notUpYet : t.today.upAtLabel}
      </ThemedText>
      {wake === null ? (
        <View style={styles.heroRow}>
          <ThemedText style={[styles.heroTime, { color: theme.heroInk }]}>
            {clockText(usual)}
          </ThemedText>
          <PressScale
            accessibilityRole="button"
            onPress={() => void markUp()}
            style={[styles.up, { backgroundColor: theme.heroInk }]}
          >
            <Icon name="sun" size={18} color={theme.hero} />
            <ThemedText style={[styles.bold, { color: theme.hero }]}>{t.today.up}</ThemedText>
          </PressScale>
        </View>
      ) : (
        <View style={styles.heroRow}>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={t.desk.earlier}
            onPress={() => void nudgeUp(-5)}
            style={round}
          >
            <ThemedText style={{ color: theme.heroInk }}>−</ThemedText>
          </PressScale>
          <ThemedText style={[styles.heroTime, { color: theme.heroInk }]}>
            {clockText(wake)}
          </ThemedText>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={t.desk.later}
            onPress={() => void nudgeUp(5)}
            style={round}
          >
            <ThemedText style={{ color: theme.heroInk }}>+</ThemedText>
          </PressScale>
        </View>
      )}
      <ThemedText style={[styles.small, { color: theme.heroMuted }]}>
        {t.desk.plan(clockText(plan.bed), clockText(plan.windDown), clockText(day.dip))}
      </ThemedText>
    </View>
  );
}

/** Three numbers beside the plan: money, mood, and gym (or the cycle, or meds). */
function KeyNumbers({ mood }: { mood: number | null }) {
  const { t, lang } = useStrings();
  const { on } = useProfile();
  const { result, hasAccounts } = useLeftToSpend();
  const gym = useGym();
  const cycle = useCycle();
  const { meds, taken } = useMeds();
  const tiles: ReactNode[] = [];

  if (on('money')) {
    const ready = result !== null && hasAccounts;
    tiles.push(
      <Tile
        key="money"
        icon="wallet"
        label={t.budget.leftToSpend}
        value={ready ? formatCents(result.amount, lang) : '—'}
        sub={
          ready && result.perDay !== null && result.nextIncome
            ? t.desk.perDayUntil(
                formatCents(result.perDay, lang),
                formatDate(result.nextIncome).slice(0, 5),
              )
            : t.desk.noData
        }
        style={styles.tileSlot}
      />,
    );
  }
  tiles.push(
    <Tile
      key="mood"
      icon="heart"
      label={t.today.parts.mood}
      value={mood === null ? t.desk.moodNone : (t.today.mood.levels[mood] ?? '—')}
      sub={mood === null ? t.desk.moodSub : t.today.mood.title}
      style={styles.tileSlot}
    />,
  );
  if (on('gym') && gym.planned) {
    const todayPlanned = gym.week.find((d) => d.date === gym.today)?.mark === 'planned';
    tiles.push(
      <Tile
        key="gym"
        icon="dumbbell"
        label={t.today.parts.gym}
        value={t.gym.ofPlanned(gym.count.done, gym.count.planned)}
        sub={todayPlanned ? t.desk.gymToday : t.desk.gymRest}
        style={styles.tileSlot}
      />,
    );
  } else if (on('cycle') && cycle.has && cycle.now) {
    tiles.push(
      <Tile
        key="cycle"
        icon="drop"
        label={t.today.parts.cycle}
        value={t.cycle.day(cycle.now.day)}
        sub={t.cycle.phases[cycle.now.phase]}
        style={styles.tileSlot}
      />,
    );
  } else if (on('meds')) {
    tiles.push(
      <Tile
        key="meds"
        icon="pill"
        label={t.desk.medsTitle}
        value={meds.length ? t.medsCard.taken(countTaken(meds, taken), meds.length) : '—'}
        sub={meds.length ? t.desk.tapWhenTaken : t.desk.noData}
        style={styles.tileSlot}
      />,
    );
  }
  return (
    <>
      {tiles.map((tile, i) => (
        <RiseIn key={i} delay={60 + i * 30} style={styles.tileSlot}>
          {tile}
        </RiseIn>
      ))}
    </>
  );
}

function MedsPanel() {
  const { t } = useStrings();
  const theme = useTheme();
  const { meds, taken } = useMeds();
  return (
    <Panel style={styles.grow}>
      <PanelTitle icon="pill">{t.desk.medsTitle}</PanelTitle>
      {meds.length === 0 ? (
        <SetUpLink
          text={t.today.mood.medsSetUp}
          action={t.today.mood.medsAction}
          href="/settings"
        />
      ) : (
        meds.map((med) => {
          const done = taken.includes(med.id);
          return (
            <PressScale
              key={med.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={`${med.name} · ${clockText(med.time)}`}
              onPress={() => void tickMed(med.id)}
              depth={0.97}
              style={[
                styles.medRow,
                {
                  borderColor: done ? theme.accent : theme.border,
                  backgroundColor: done ? theme.backgroundSelected : theme.background,
                },
              ]}
            >
              <ThemedText
                style={[styles.medName, done && { color: theme.accent }]}
                numberOfLines={1}
              >
                {`${med.name} · ${clockText(med.time)}`}
              </ThemedText>
              <ThemedText type="label" style={{ color: done ? theme.accent : theme.textSecondary }}>
                {done ? t.desk.takenMark : t.desk.tapWhenTaken}
              </ThemedText>
            </PressScale>
          );
        })
      )}
    </Panel>
  );
}

function FoodPanel() {
  const { t } = useStrings();
  const theme = useTheme();
  const food = useFood();
  const { detailed } = useProfile();
  const { totals, goals } = food;
  if (!detailed('food'))
    return (
      <Panel style={styles.grow}>
        <PanelTitle icon="bowl">{t.food.didYouEat}</PanelTitle>
        <MealTicks meals={food.meals} />
        <View style={styles.bar}>
          <View style={styles.barText}>
            <ThemedText type="label">{t.today.food.water}</ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {t.food.glasses(totals.water, goals.water)}
            </ThemedText>
          </View>
          <View style={[styles.track, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.foodFill,
                {
                  width: `${share(totals.water, goals.water) * 100}%`,
                  backgroundColor: theme.accent,
                },
              ]}
            />
          </View>
        </View>
        <PressScale
          accessibilityRole="button"
          onPress={() => void drink(1)}
          style={[styles.choreLine, { borderColor: theme.border }]}
        >
          <Icon name="drop" size={18} color={theme.accent} />
          <ThemedText style={styles.choreName}>{t.food.addGlass}</ThemedText>
        </PressScale>
      </Panel>
    );
  const bars = [
    {
      name: t.today.food.energy,
      value: t.food.kcal(totals.kcal),
      part: share(totals.kcal, goals.kcal),
    },
    {
      name: t.today.food.protein,
      value: t.food.grams(totals.protein),
      part: share(totals.protein, goals.protein),
    },
    {
      name: t.today.food.water,
      value: t.food.glasses(totals.water, goals.water),
      part: share(totals.water, goals.water),
    },
  ];
  return (
    <Panel style={styles.grow}>
      <PanelTitle icon="bowl">{t.desk.foodTitle}</PanelTitle>
      {bars.map((bar) => (
        <View key={bar.name} style={styles.bar}>
          <View style={styles.barText}>
            <ThemedText type="label">{bar.name}</ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {food.started ? bar.value : '—'}
            </ThemedText>
          </View>
          <View style={[styles.track, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.foodFill,
                { width: `${bar.part * 100}%`, backgroundColor: theme.accent },
              ]}
            />
          </View>
        </View>
      ))}
      {food.started ? (
        <PressScale
          accessibilityRole="button"
          onPress={() => void drink(1)}
          style={[styles.choreLine, { borderColor: theme.border }]}
        >
          <Icon name="drop" size={18} color={theme.accent} />
          <ThemedText style={styles.choreName}>{t.food.addGlass}</ThemedText>
        </PressScale>
      ) : (
        <SetUpLink text={t.today.food.setUpText} action={t.today.food.action} href="/food" />
      )}
    </Panel>
  );
}

function MoodPanel() {
  const { t } = useStrings();
  const mood = useMood();
  return (
    <Panel style={styles.grow}>
      <PanelTitle icon="heart">{t.desk.moodTitle}</PanelTitle>
      <View style={styles.faces}>
        {MOOD_LEVELS.map((level) => (
          <Face
            key={level}
            level={level}
            label={t.today.mood.levels[level]}
            selected={mood === level}
            onPress={() => void pickMood(level)}
          />
        ))}
      </View>
      <ThemedText themeColor="accent" style={styles.center}>
        {mood === null ? ' ' : t.today.mood.levels[mood]}
      </ThemedText>
    </Panel>
  );
}

function SleepPanel() {
  const { t } = useStrings();
  const now = useNow();
  const { profile } = useProfile();
  const { wake } = useWake();
  const day = dayEnergy(wake ?? profile.wake);
  // Bedtime from tomorrow's wake-up and the sleep the person needs (spec 033).
  const { plan } = useSleepPlan();
  const night = useHealth().lastNight;
  const rows = [
    { label: t.desk.windDown, time: clockText(plan.windDown) },
    { label: t.sleep.bedBy, time: clockText(plan.bed) },
    { label: t.sleep.upTomorrow, time: clockText(plan.wake) },
  ];
  return (
    <Panel style={styles.grow}>
      <PanelTitle icon="moon">{t.desk.sleepTitle}</PanelTitle>
      <View style={styles.sleepRow}>
        {rows.map((row) => (
          <View key={row.label} style={styles.sleepItem}>
            <ThemedText type="label" themeColor="textSecondary">
              {row.label}
            </ThemedText>
            <ThemedText style={styles.sleepTime}>{row.time}</ThemedText>
          </View>
        ))}
      </View>
      <ThemedText type="label" themeColor="textSecondary">
        {planReason(t, plan, profile)}
      </ThemedText>
      {night ? (
        <ThemedText type="label">
          {`${t.connect.lastNight}: ${t.connect.asleep(t.sleep.hours(night.asleep))}`}
        </ThemedText>
      ) : null}
      <View
        style={styles.curve}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ThemedText type="label" themeColor="textSecondary">
          {`${t.today.bestFocus} ${clockText(day.focus)} · ${t.today.energyDip} ${clockText(day.dip)}`}
        </ThemedText>
        <EnergyCurve share={dayShare(wake ?? profile.wake, minutesNow(now))} />
      </View>
      <View style={styles.push} />
      <LinkLine label={t.today.sleepLink} href="/body?section=sleep" />
    </Panel>
  );
}

function HomePanel() {
  const { t } = useStrings();
  const theme = useTheme();
  const home = useHome();
  if (home.home.chores.length === 0) {
    return (
      <Panel style={styles.grow}>
        <PanelTitle icon="home">{t.desk.homeTitle}</PanelTitle>
        <SetUpLink text={t.today.home.setUpText} action={t.today.home.action} href="/home" />
      </Panel>
    );
  }
  return (
    <Panel style={styles.grow}>
      <PanelTitle icon="home">{t.desk.homeTitle}</PanelTitle>
      <ThemedText themeColor="textSecondary">{t.homeChores.subtitle(home.due.length)}</ThemedText>
      {home.due.slice(0, 3).map((c) => (
        <PressScale
          key={c.id}
          accessibilityRole="button"
          accessibilityLabel={`${t.homeChores.done}: ${c.name}`}
          onPress={() => void choreDone(c.id)}
          style={[styles.choreLine, { borderColor: theme.border }]}
        >
          <Icon name={c.icon} size={18} color={theme.accent} />
          <ThemedText style={styles.choreName} numberOfLines={1}>
            {c.name}
          </ThemedText>
          <Icon name="check" size={18} color={theme.textSecondary} />
        </PressScale>
      ))}
      {home.due.length === 0 ? <ThemedText>{t.homeChores.allDone}</ThemedText> : null}
      <View style={styles.push} />
      <LinkLine label={t.homeChores.title} href="/home" />
    </Panel>
  );
}

function CyclePanel() {
  const { t } = useStrings();
  const cycle = useCycle();
  const now = cycle.has ? cycle.now : null;
  if (!now) {
    return (
      <Panel style={styles.grow}>
        <PanelTitle icon="drop">{t.today.parts.cycle}</PanelTitle>
        <SetUpLink
          text={t.today.cycle.setUpText}
          action={t.today.cycle.action}
          href="/body?section=cycle"
        />
      </Panel>
    );
  }
  const advice = t.cycle.advice[now.phase];
  return (
    <Panel style={styles.grow}>
      <PanelTitle icon="drop">{t.desk.cycleTitle(now.day, t.cycle.phases[now.phase])}</PanelTitle>
      <ThemedText themeColor="textSecondary">
        {`${now.late ? t.cycle.late : t.cycle.untilPeriod(now.untilPeriod)}. ${t.cycle.move}: ${advice.move}`}
      </ThemedText>
      <LinkLine label={t.today.cycle.whole} href="/body?section=cycle" />
    </Panel>
  );
}

function NotePanel({ wake, mood, now }: { wake: number | null; mood: number | null; now: number }) {
  const { t } = useStrings();
  const theme = useTheme();
  const level = mood === null ? null : (MOOD_LEVELS.find((l) => l === mood) ?? null);
  const note = dayNote(wake, level, now);
  const text =
    note.kind === 'low'
      ? t.desk.noteLow
      : note.kind === 'morning'
        ? t.desk.noteMorning
        : note.kind === 'dip'
          ? t.desk.noteDip(clockText(note.at))
          : t.desk.noteBed(clockText(note.at));
  return (
    <View
      style={[styles.note, { backgroundColor: theme.backgroundSelected }]}
      accessibilityLiveRegion="polite"
    >
      <Icon name="sparkle" size={18} color={theme.accent} />
      <ThemedText style={[styles.noteText, { color: theme.accent }]}>{text}</ThemedText>
    </View>
  );
}

function SetUpLink({
  text,
  action,
  href,
}: {
  text: string;
  action: string;
  href: '/settings' | '/food' | '/home' | '/body?section=cycle';
}) {
  const theme = useTheme();
  return (
    <View style={styles.setUp}>
      <ThemedText type="label" themeColor="textSecondary">
        {text}
      </ThemedText>
      <PressScale
        accessibilityRole="link"
        onPress={() => router.navigate(href)}
        style={[styles.setUpButton, { backgroundColor: withAlpha(theme.accent, 0.16) }]}
      >
        <ThemedText type="label" themeColor="accent" style={styles.bold}>
          {`${action} ›`}
        </ThemedText>
      </PressScale>
    </View>
  );
}

function LinkLine({
  label,
  href,
}: {
  label: string;
  href: '/body?section=sleep' | '/body?section=cycle' | '/home';
}) {
  return (
    <PressScale
      accessibilityRole="link"
      onPress={() => router.navigate(href)}
      style={styles.linkLine}
    >
      <ThemedText type="label" themeColor="accent" style={styles.bold}>
        {`${label} ›`}
      </ThemedText>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  choreLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  choreName: { flex: 1 },
  foodFill: { height: '100%', borderRadius: 4 },
  page: { flexGrow: 1, paddingHorizontal: 32, paddingVertical: 28, gap: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 16,
  },
  headerText: { flex: 1, gap: 4 },
  h1: { fontSize: 34, lineHeight: 40, fontWeight: 700, letterSpacing: -0.8 },
  dayLine: { fontSize: 15, textTransform: 'capitalize' },
  primary: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bold: { fontWeight: 600 },
  topRow: { flexDirection: 'row', gap: 14, minHeight: 150 },
  heroSlot: { flex: 1.4 },
  tileSlot: { flex: 1, minWidth: 100 },
  wrap: { flexWrap: 'wrap' },
  phoneHeader: { flexDirection: 'column', alignItems: 'stretch' },
  phoneH1: { fontSize: 28, lineHeight: 34 },
  full: { width: '100%' },
  hero: { flex: 1, borderRadius: 30, padding: 20, justifyContent: 'space-between', gap: 10 },
  heroRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  heroTime: { fontSize: 38, lineHeight: 46, fontWeight: 700, fontVariant: ['tabular-nums'] },
  small: { fontSize: 13 },
  round: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  up: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  columns: { flex: 1, flexDirection: 'row', gap: 14, alignItems: 'stretch' },
  column: { flex: 1, gap: 14 },
  grow: { flexGrow: 1 },
  medRow: {
    minHeight: 44,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  medName: { flex: 1 },
  bar: { gap: 4 },
  barText: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 6, borderRadius: 3 },
  faces: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  center: { textAlign: 'center' },
  sleepRow: { flexDirection: 'row', gap: 8 },
  sleepItem: { flex: 1, gap: 2 },
  sleepTime: { fontSize: 24, lineHeight: 30, fontWeight: 700, fontVariant: ['tabular-nums'] },
  curve: { gap: 6, alignItems: 'center', paddingTop: 6 },
  push: { flexGrow: 1 },
  note: {
    flexGrow: 1,
    borderRadius: 22,
    padding: 14,
    flexDirection: 'row',
    gap: 10,
    minHeight: 80,
  },
  noteText: { flex: 1, fontSize: 14, lineHeight: 20 },
  setUp: { gap: 8, alignItems: 'flex-start' },
  setUpButton: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  linkLine: { alignSelf: 'flex-start', paddingVertical: 4 },
});
