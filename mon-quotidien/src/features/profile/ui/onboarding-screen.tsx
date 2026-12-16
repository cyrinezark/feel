import { useEffect, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import type { Med } from '@/features/meds/domain';
import { newMedId, setMeds } from '@/features/meds/ui/use-meds';
import { setMorningEnabled, setMorningTime } from '@/features/reminders/ui/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, parseDate } from '@/lib/dates';

import {
  adaptNote,
  clampCycleLength,
  CYCLE_ANSWERS,
  GENDERS,
  hasCycle,
  HABIT_LEVELS,
  HORMONES,
  MIND_PROFILES,
  offeredModules,
  PRONOUNS,
  shiftMinutes,
  type HealthProfile,
  type ModuleId,
  type Profile,
} from '../domain';
import { updateHealth, updateProfile, useProfile } from './use-profile';

const STEPS = 11;
const LAST = STEPS - 1;
const MORNING_TIMES = [7 * 60, 7 * 60 + 30, 8 * 60] as const;

const MODULE_ICONS: Record<ModuleId, IconName> = {
  sleep: 'moon',
  food: 'bowl',
  cycle: 'drop',
  gym: 'dumbbell',
  mind: 'heart',
  meds: 'pill',
  home: 'home',
  money: 'wallet',
};

const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/**
 * First launch (spec 003): a few questions, one per screen, every one skippable.
 * Answers are saved at "Finish"; "Open Today" ends it.
 */
export function OnboardingScreen() {
  const { t } = useStrings();
  const o = t.onboarding;
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const saved = useProfile();

  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>(saved.profile);
  const [health, setHealth] = useState<HealthProfile>(saved.health);
  const [periodText, setPeriodText] = useState(
    saved.health.lastPeriod ? formatDate(saved.health.lastPeriod) : '',
  );
  const [takesMeds, setTakesMeds] = useState<boolean | null>(null);
  const [meds, setMedRows] = useState<Med[]>([]);
  const [medName, setMedName] = useState('');
  const [medTime, setMedTime] = useState(8 * 60);
  const [morning, setMorning] = useState<number | null>(7 * 60 + 30);

  const p = (change: Partial<Profile>) => setProfile((x) => ({ ...x, ...change }));
  const h = (change: Partial<HealthProfile>) => setHealth((x) => ({ ...x, ...change }));
  const name = profile.name.trim() || o.friend;

  const finish = async () => {
    const lastPeriod = parseDate(periodText);
    await updateHealth({ ...health, lastPeriod: hasCycle(health) ? lastPeriod : null });
    await updateProfile({ ...profile, done: false });
    if (takesMeds && meds.length > 0) await setMeds(meds);
    if (morning !== null) {
      await setMorningTime({ hour: Math.floor(morning / 60), minute: morning % 60 });
      await setMorningEnabled(true);
    } else {
      await setMorningEnabled(false);
    }
  };

  const next = () => {
    if (step === LAST - 1) {
      finish().catch(() => console.warn('First-launch answers could not be saved.'));
    }
    setStep((s) => Math.min(LAST, s + 1));
  };

  const modulesOn = offeredModules(health).filter((id) => profile.modules[id]);
  let body: ReactNode = null;

  switch (step) {
    case 0:
      body = (
        <>
          <Logo />
          <Title>{o.welcomeTitle}</Title>
          <Lead>{o.welcomeText}</Lead>
          <Label>{o.nameQ}</Label>
          <Field
            value={profile.name}
            onChangeText={(name) => p({ name })}
            placeholder={o.namePlaceholder}
            label={o.nameQ}
            autoComplete="given-name"
          />
        </>
      );
      break;
    case 1:
      body = (
        <>
          <Title>{o.aboutTitle(name)}</Title>
          <Lead>{o.aboutText}</Lead>
          <Label>{o.gender}</Label>
          <Chips
            options={GENDERS}
            labels={o.genders}
            selected={health.gender}
            onPick={(gender) => h({ gender })}
          />
          {health.gender === 'describe' ? (
            <Field
              value={health.genderText}
              onChangeText={(genderText) => h({ genderText })}
              placeholder={o.describePlaceholder}
              label={o.describePlaceholder}
            />
          ) : null}
          <Label>{o.pronouns}</Label>
          <Chips
            options={PRONOUNS}
            labels={o.pronounOptions}
            selected={profile.pronouns}
            onPick={(pronouns) => p({ pronouns })}
          />
        </>
      );
      break;
    case 2:
      body = (
        <>
          <Title>{o.bodyTitle}</Title>
          <Lead>{o.cycleQ}</Lead>
          <Chips
            options={CYCLE_ANSWERS}
            labels={o.cycleOptions}
            selected={health.cycle}
            onPick={(cycle) => h({ cycle })}
          />
          {hasCycle(health) ? (
            <View style={[styles.box, { backgroundColor: theme.backgroundElement }]}>
              <Row label={o.usualLength}>
                <Stepper
                  value={o.days(health.cycleLength)}
                  less={o.shorter}
                  more={o.longer}
                  onLess={() => h({ cycleLength: clampCycleLength(health.cycleLength - 1) })}
                  onMore={() => h({ cycleLength: clampCycleLength(health.cycleLength + 1) })}
                />
              </Row>
              <Label>{o.lastPeriod}</Label>
              <Field
                value={periodText}
                onChangeText={setPeriodText}
                placeholder={o.datePlaceholder}
                label={o.lastPeriod}
                keyboardType="numbers-and-punctuation"
              />
              {periodText.trim() !== '' && parseDate(periodText) === null ? (
                <ThemedText type="label" themeColor="accent">
                  {o.badDate}
                </ThemedText>
              ) : null}
              <ThemedText type="label" themeColor="textSecondary">
                {o.cycleNote}
              </ThemedText>
            </View>
          ) : null}
        </>
      );
      break;
    case 3:
      body = (
        <>
          <Title>{o.hormonesTitle}</Title>
          <Lead>{`${o.hormonesQ} ${o.optional}`}</Lead>
          <Chips
            options={HORMONES}
            labels={o.hormoneOptions}
            selected={health.hormones}
            onPick={(hormones) => h({ hormones })}
          />
          <View style={[styles.box, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText>{o.adapt[adaptNote(health)]}</ThemedText>
          </View>
        </>
      );
      break;
    case 4:
      body = (
        <>
          <Title>{o.daysTitle}</Title>
          <Row label={o.usualWake}>
            <Stepper
              value={clock(profile.wake)}
              less={o.earlier}
              more={o.later}
              onLess={() => p({ wake: shiftMinutes(profile.wake, -15) })}
              onMore={() => p({ wake: shiftMinutes(profile.wake, 15) })}
            />
          </Row>
          <Label>{o.workDays}</Label>
          <View style={styles.week}>
            {o.dayNames.map((day, i) => {
              const on = profile.workDays[i] === true;
              return (
                <PressScale
                  key={day}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={day}
                  onPress={() =>
                    p({ workDays: profile.workDays.map((d, j) => (j === i ? !d : d)) })
                  }
                  style={[
                    styles.weekDay,
                    { backgroundColor: on ? theme.accent : theme.backgroundElement },
                  ]}
                >
                  <ThemedText
                    type="label"
                    style={[styles.bold, { color: on ? theme.onAccent : theme.text }]}
                  >
                    {day.slice(0, 1)}
                  </ThemedText>
                </PressScale>
              );
            })}
          </View>
          <Row label={o.from}>
            <Stepper
              value={clock(profile.workFrom)}
              less={o.earlier}
              more={o.later}
              onLess={() => p({ workFrom: shiftMinutes(profile.workFrom, -15) })}
              onMore={() => p({ workFrom: shiftMinutes(profile.workFrom, 15) })}
            />
          </Row>
          <Row label={o.to}>
            <Stepper
              value={clock(profile.workTo)}
              less={o.earlier}
              more={o.later}
              onLess={() => p({ workTo: shiftMinutes(profile.workTo, -15) })}
              onMore={() => p({ workTo: shiftMinutes(profile.workTo, 15) })}
            />
          </Row>
        </>
      );
      break;
    case 5:
      body = (
        <>
          <Title>{o.habitsTitle}</Title>
          <Lead>{o.habitsText}</Lead>
          <Label>{o.coffeeQ}</Label>
          <Chips
            options={HABIT_LEVELS}
            labels={o.coffeeOptions}
            selected={health.coffee}
            onPick={(coffee) => h({ coffee })}
          />
          {health.coffee ? (
            <ThemedText type="label" themeColor="textSecondary">
              {health.coffee === 'no' ? o.coffeeNoNote : o.coffeeYesNote}
            </ThemedText>
          ) : null}
          <Label>{o.alcoholQ}</Label>
          <Chips
            options={HABIT_LEVELS}
            labels={o.alcoholOptions}
            selected={health.alcohol}
            onPick={(alcohol) => h({ alcohol })}
          />
        </>
      );
      break;
    case 6:
      body = (
        <>
          <Title>{o.medsTitle}</Title>
          <Lead>{o.medsQ}</Lead>
          <Chips
            options={['yes', 'no'] as const}
            labels={{ yes: o.yes, no: o.no }}
            selected={takesMeds === null ? null : takesMeds ? 'yes' : 'no'}
            onPick={(answer) => setTakesMeds(answer === null ? null : answer === 'yes')}
          />
          {takesMeds ? (
            <View style={[styles.box, { backgroundColor: theme.backgroundElement }]}>
              {meds.map((med) => (
                <View key={med.id} style={styles.medRow}>
                  <Icon name="pill" size={18} color={theme.accent} />
                  <ThemedText style={styles.medName}>{med.name}</ThemedText>
                  <ThemedText themeColor="textSecondary">{clock(med.time)}</ThemedText>
                  <PressScale
                    accessibilityRole="button"
                    accessibilityLabel={t.common.removeNamed(med.name)}
                    hitSlop={8}
                    onPress={() => setMedRows((list) => list.filter((m) => m.id !== med.id))}
                  >
                    <ThemedText themeColor="textSecondary">✕</ThemedText>
                  </PressScale>
                </View>
              ))}
              <Field
                value={medName}
                onChangeText={setMedName}
                placeholder={t.medsCard.namePlaceholder}
                label={t.medsCard.name}
              />
              <Row label={t.medsCard.time}>
                <Stepper
                  value={clock(medTime)}
                  less={o.earlier}
                  more={o.later}
                  onLess={() => setMedTime((m) => shiftMinutes(m, -30))}
                  onMore={() => setMedTime((m) => shiftMinutes(m, 30))}
                />
              </Row>
              <Button
                title={t.medsCard.add}
                onPress={() => {
                  if (medName.trim() === '') return;
                  setMedRows((list) => [
                    ...list,
                    { id: newMedId(), name: medName.trim(), time: medTime },
                  ]);
                  setMedName('');
                }}
              />
              <ThemedText type="label" themeColor="textSecondary">
                {o.medsNote}
              </ThemedText>
            </View>
          ) : null}
        </>
      );
      break;
    case 7:
      body = (
        <>
          <Title>{o.modulesTitle}</Title>
          <Lead>{o.modulesText}</Lead>
          <View style={styles.grid}>
            {offeredModules(health).map((id) => {
              const on = profile.modules[id];
              return (
                <PressScale
                  key={id}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={o.moduleNames[id]}
                  onPress={() => p({ modules: { ...profile.modules, [id]: !on } })}
                  style={[
                    styles.module,
                    {
                      borderColor: on ? theme.accent : theme.border,
                      backgroundColor: on ? theme.backgroundSelected : 'transparent',
                    },
                  ]}
                >
                  <Icon name={MODULE_ICONS[id]} size={20} color={on ? theme.accent : theme.text} />
                  <ThemedText style={[styles.bold, on && { color: theme.accent }]}>
                    {o.moduleNames[id]}
                  </ThemedText>
                </PressScale>
              );
            })}
          </View>
        </>
      );
      break;
    case 8:
      body = (
        <>
          <Title>{o.mindTitle}</Title>
          <Lead>{o.mindText}</Lead>
          <View style={styles.chips}>
            {MIND_PROFILES.map((id) => {
              const on = health.mindProfiles.includes(id);
              return (
                <Chip
                  key={id}
                  label={o.mindOptions[id]}
                  on={on}
                  role="checkbox"
                  onPress={() =>
                    h({
                      mindProfiles: on
                        ? health.mindProfiles.filter((x) => x !== id)
                        : MIND_PROFILES.filter((x) => x === id || health.mindProfiles.includes(x)),
                    })
                  }
                />
              );
            })}
          </View>
        </>
      );
      break;
    case 9:
      body = (
        <>
          <Title>{o.lastTitle}</Title>
          <Label>{o.morning}</Label>
          <View style={styles.chips}>
            {MORNING_TIMES.map((time) => (
              <Chip
                key={time}
                label={clock(time)}
                on={morning === time}
                onPress={() => setMorning(time)}
              />
            ))}
            <Chip label={o.off} on={morning === null} onPress={() => setMorning(null)} />
          </View>
          <View style={[styles.box, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText themeColor="textSecondary">{o.lastText}</ThemedText>
          </View>
        </>
      );
      break;
    default:
      body = (
        <View style={styles.done}>
          <Burst />
          <Title center>{o.doneTitle(name)}</Title>
          <ThemedText themeColor="textSecondary" style={styles.centerText}>
            {o.summary(
              modulesOn.map((id) => o.moduleNames[id]).join(', '),
              modulesOn.length,
              health.coffee === 'no',
              morning === null ? null : clock(morning),
            )}
          </ThemedText>
        </View>
      );
  }

  const inQuestions = step > 0 && step < LAST;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      <View style={[styles.top, { paddingTop: insets.top + Spacing.three }]}>
        <View style={styles.topRow}>
          {inQuestions ? (
            <PressScale
              accessibilityRole="button"
              accessibilityLabel={o.back}
              onPress={() => setStep((s) => s - 1)}
              style={[styles.back, { backgroundColor: theme.backgroundElement }]}
            >
              <ThemedText>‹</ThemedText>
            </PressScale>
          ) : (
            <View />
          )}
          {inQuestions ? (
            <ThemedText type="label" themeColor="textSecondary">
              {o.step(step, LAST - 1)}
            </ThemedText>
          ) : null}
        </View>
        <Progress share={step / LAST} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <RiseIn key={step} style={styles.inner}>
          {body}
        </RiseIn>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.three }]}>
        {step < LAST ? (
          <Button
            title={step === 0 ? o.start : step === LAST - 1 ? o.finish : o.next}
            variant="primary"
            onPress={next}
          />
        ) : (
          <Button
            title={o.openToday}
            variant="primary"
            onPress={() => {
              updateProfile({ done: true }).catch(() =>
                console.warn('First launch could not be closed.'),
              );
            }}
          />
        )}
        {inQuestions ? (
          <View style={styles.centerSelf}>
            <Button title={o.skip} onPress={next} />
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

function Title({ children, center }: { children: string; center?: boolean }) {
  return (
    <ThemedText
      type="title"
      accessibilityRole="header"
      style={center ? styles.centerText : undefined}
    >
      {children}
    </ThemedText>
  );
}

function Lead({ children }: { children: string }) {
  return (
    <ThemedText themeColor="textSecondary" style={styles.lead}>
      {children}
    </ThemedText>
  );
}

function Label({ children }: { children: string }) {
  return <ThemedText style={styles.bold}>{children}</ThemedText>;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <ThemedText style={styles.bold}>{label}</ThemedText>
      {children}
    </View>
  );
}

function Field({
  label,
  ...rest
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoComplete?: 'given-name';
  keyboardType?: 'numbers-and-punctuation';
}) {
  const theme = useTheme();
  return (
    <TextInput
      accessibilityLabel={label}
      placeholderTextColor={theme.textSecondary}
      style={[
        styles.field,
        { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}
      {...rest}
    />
  );
}

function Chip({
  label,
  on,
  onPress,
  role = 'radio',
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox';
}) {
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole={role}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      depth={0.92}
      style={[
        styles.chip,
        {
          borderColor: on ? theme.accent : theme.border,
          backgroundColor: on ? theme.accent : theme.background,
        },
      ]}
    >
      <ThemedText style={[styles.chipText, { color: on ? theme.onAccent : theme.text }]}>
        {`${on && role === 'checkbox' ? '✓ ' : ''}${label}`}
      </ThemedText>
    </PressScale>
  );
}

/** One choice among a few; tapping the chosen one again clears it. */
function Chips<K extends string>({
  options,
  labels,
  selected,
  onPick,
}: {
  options: readonly K[];
  labels: Record<K, string>;
  selected: K | null;
  onPick: (value: K | null) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.chips}>
      {options.map((option) => (
        <Chip
          key={option}
          label={labels[option]}
          on={selected === option}
          onPress={() => onPick(selected === option ? null : option)}
        />
      ))}
    </View>
  );
}

function Stepper({
  value,
  less,
  more,
  onLess,
  onMore,
}: {
  value: string;
  less: string;
  more: string;
  onLess: () => void;
  onMore: () => void;
}) {
  const theme = useTheme();
  const round = [styles.round, { borderColor: theme.border, backgroundColor: theme.background }];
  return (
    <View style={styles.stepper}>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={less}
        onPress={onLess}
        style={round}
      >
        <ThemedText style={styles.bold}>−</ThemedText>
      </PressScale>
      <ThemedText style={styles.stepValue}>{value}</ThemedText>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={more}
        onPress={onMore}
        style={round}
      >
        <ThemedText style={styles.bold}>+</ThemedText>
      </PressScale>
    </View>
  );
}

function Progress({ share }: { share: number }) {
  const theme = useTheme();
  const still = useReducedMotion();
  const width = useSharedValue(share);
  useEffect(() => {
    width.set(
      still ? share : withTiming(share, { duration: 500, easing: Easing.out(Easing.cubic) }),
    );
  }, [share, still, width]);
  const look = useAnimatedStyle(() => ({ width: `${Math.round(width.value * 100)}%` }));
  return (
    <View style={[styles.track, { backgroundColor: theme.border }]}>
      <Animated.View
        style={[styles.fill, { backgroundColor: theme.accent, shadowColor: theme.accent }, look]}
      />
    </View>
  );
}

function Logo() {
  const theme = useTheme();
  return (
    <View style={[styles.logo, { backgroundColor: theme.hero }]}>
      <Icon name="heart" size={36} color={theme.heroInk} />
    </View>
  );
}

/** Little dots flying out of the tick, once. */
function Burst() {
  const theme = useTheme();
  return (
    <View style={styles.burst}>
      {Array.from({ length: 12 }, (_, i) => (
        <Dot key={i} index={i} color={i % 2 ? theme.accent : theme.period} />
      ))}
      <View style={[styles.tick, { backgroundColor: theme.accent }]}>
        <Icon name="check" size={44} color={theme.onAccent} />
      </View>
    </View>
  );
}

function Dot({ index, color }: { index: number; color: string }) {
  const still = useReducedMotion();
  const go = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (still) return;
    go.set(
      withDelay(
        200 + index * 15,
        withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
      ),
    );
  }, [go, index, still]);
  const angle = (index / 12) * Math.PI * 2;
  const look = useAnimatedStyle(() => ({
    opacity: 1 - go.value,
    transform: [
      { translateX: Math.cos(angle) * 90 * go.value },
      { translateY: Math.sin(angle) * 90 * go.value },
      { scale: 0.4 + 0.6 * go.value },
    ],
  }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, look]} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { paddingHorizontal: Spacing.four, gap: Spacing.two },
  topRow: {
    minHeight: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  back: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, shadowOpacity: 0.8, shadowRadius: 6 },
  content: { flexGrow: 1, paddingHorizontal: Spacing.four, paddingVertical: Spacing.four },
  inner: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 14 },
  bottom: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.one,
    width: '100%',
    maxWidth: 520 + Spacing.four * 2,
    alignSelf: 'center',
  },
  centerSelf: { alignSelf: 'center' },
  centerText: { textAlign: 'center' },
  lead: { fontSize: 17, lineHeight: 24 },
  bold: { fontWeight: 600 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  field: { height: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 16, fontSize: 17 },
  box: { borderRadius: 18, padding: 16, gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 21,
    borderWidth: 1,
    justifyContent: 'center',
  },
  chipText: { fontSize: 15 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    minWidth: 72,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
  week: { flexDirection: 'row', gap: 6 },
  weekDay: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  medName: { flex: 1, fontWeight: 600 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  module: {
    width: '48%',
    flexGrow: 1,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
  },
  logo: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  done: { alignItems: 'center', gap: 16, paddingTop: 60 },
  burst: { width: 100, height: 100, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', width: 12, height: 12, borderRadius: 6 },
});
