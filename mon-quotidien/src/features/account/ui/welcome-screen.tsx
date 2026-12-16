import { useEffect, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
  type TextInputProps,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import {
  isEmail,
  MIN_PASSWORD_LENGTH,
  passwordChecks,
  passwordOk,
  passwordStrength,
  type PasswordChecks,
} from '../domain';
import {
  sendPasswordReset,
  setNewPassword,
  signInWait,
  signInWithPassword,
  signUp,
} from './use-account';

const GLOW = 360;
const PROMISE_ICONS: IconName[] = ['sun', 'shield', 'sparkle'];

type Step =
  | { kind: 'signIn' }
  | { kind: 'signUp' }
  | { kind: 'forgot' }
  | { kind: 'sent'; email: string; why: 'confirm' | 'reset' };

interface WelcomeScreenProps {
  /** True after a "reset your password" link: only the new password is asked. */
  recovering?: boolean;
}

/** m:ss for a wait in milliseconds. */
const waitText = (ms: number) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

/**
 * The first screen when nobody is signed in: sign in, create an account, or reset a password
 * (spec 032). On a computer, the brand panel on the left and the form on the right.
 */
export function WelcomeScreen({ recovering = false }: WelcomeScreenProps) {
  const { t } = useStrings();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [step, setStep] = useState<Step>({ kind: 'signIn' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [waitUntil, setWaitUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  // Counts down while this device must wait after too many wrong passwords.
  useEffect(() => {
    if (waitUntil <= now) return;
    const timer = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(timer);
  }, [now, waitUntil]);
  const waiting = waitUntil > now ? waitUntil - now : 0;

  const go = (next: Step) => {
    setProblem(null);
    setAgain('');
    setStep(next);
  };

  /** Runs one request at a time and shows its problem, if any. */
  const run = async (check: () => string | null, request: () => Promise<string | null>) => {
    if (busy) return;
    const invalid = check();
    if (invalid) {
      setProblem(invalid);
      return;
    }
    setBusy(true);
    setProblem(null);
    const result = await request();
    setBusy(false);
    setProblem(result);
  };

  const checkEmail = () => (isEmail(email) ? null : t.welcome.badEmail);
  const checkNew = (value: string) =>
    !passwordOk(value, email) ? t.welcome.weak : value !== again ? t.welcome.mismatch : null;

  const startWait = async () => {
    const ms = await signInWait();
    setNow(Date.now());
    setWaitUntil(Date.now() + ms);
  };

  const submitSignIn = () =>
    run(
      () => checkEmail() ?? (password.length === 0 ? t.welcome.wrong : null),
      async () => {
        const result = await signInWithPassword(email, password);
        if (result === 'ok') return null;
        if (result === 'wrong' || result === 'wait') {
          await startWait();
          return result === 'wrong' ? t.welcome.wrong : null;
        }
        if (result === 'unconfirmed') return t.welcome.unconfirmed;
        return t.welcome.failed;
      },
    );

  const submitSignUp = () =>
    run(
      () => checkEmail() ?? checkNew(password),
      async () => {
        const result = await signUp(email, password);
        if (result === 'sent') setStep({ kind: 'sent', email: email.trim(), why: 'confirm' });
        if (result === 'weak') return t.welcome.weak;
        if (result === 'failed') return t.welcome.failed;
        return null;
      },
    );

  const submitForgot = () =>
    run(checkEmail, async () => {
      const ok = await sendPasswordReset(email);
      if (ok) setStep({ kind: 'sent', email: email.trim(), why: 'reset' });
      return ok ? null : t.welcome.failed;
    });

  const submitNewPassword = () =>
    run(
      () => checkNew(password),
      async () => {
        const result = await setNewPassword(password);
        return result === 'ok' ? null : result === 'weak' ? t.welcome.weak : t.welcome.failed;
      },
    );

  const emailField = (
    <Field
      label={t.welcome.email}
      icon="mail"
      value={email}
      onChangeText={setEmail}
      placeholder="name@example.com"
      keyboardType="email-address"
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="email"
      textContentType="emailAddress"
      returnKeyType="next"
      maxLength={254}
    />
  );

  const newPasswordFields = (label: string, onSubmit: () => void) => (
    <>
      <PasswordField label={label} value={password} onChangeText={setPassword} isNew />
      <StrengthMeter password={password} email={email} />
      <PasswordField
        label={t.welcome.confirmPassword}
        value={again}
        onChangeText={setAgain}
        onSubmitEditing={onSubmit}
        isNew
      />
      {again.length > 0 && again !== password ? (
        <ThemedText type="label" themeColor="accent" accessibilityLiveRegion="polite">
          {t.welcome.mismatch}
        </ThemedText>
      ) : null}
    </>
  );

  let form: ReactNode;
  if (recovering) {
    form = (
      <>
        <Heading title={t.welcome.newPasswordTitle} text={t.welcome.newPasswordText} />
        <RiseIn delay={120} style={styles.form}>
          {newPasswordFields(t.welcome.newPassword, () => void submitNewPassword())}
          <Button
            title={busy ? t.welcome.busy : t.welcome.save}
            variant="primary"
            onPress={() => void submitNewPassword()}
          />
        </RiseIn>
      </>
    );
  } else if (step.kind === 'sent') {
    form = (
      <RiseIn style={styles.sent}>
        <View style={[styles.mail, { backgroundColor: theme.backgroundSelected }]}>
          <Icon name="mail" size={40} color={theme.accent} />
        </View>
        <ThemedText type="title" accessibilityRole="header" style={styles.center}>
          {t.welcome.sentTitle}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {step.why === 'confirm'
            ? t.welcome.sentNeutral(step.email)
            : t.welcome.resetText(step.email)}
        </ThemedText>
        <Button title={t.welcome.backToSignIn} onPress={() => go({ kind: 'signIn' })} />
      </RiseIn>
    );
  } else if (step.kind === 'forgot') {
    form = (
      <>
        <Heading title={t.welcome.forgotTitle} text={t.welcome.forgotText} />
        <RiseIn delay={120} style={styles.form}>
          {emailField}
          <Button
            title={busy ? t.welcome.busy : t.welcome.sendReset}
            variant="primary"
            onPress={() => void submitForgot()}
          />
          <Button title={t.welcome.backToSignIn} onPress={() => go({ kind: 'signIn' })} />
        </RiseIn>
      </>
    );
  } else {
    const signingUp = step.kind === 'signUp';
    const submit = signingUp ? submitSignUp : submitSignIn;
    const blocked = !signingUp && waiting > 0;
    form = (
      <>
        {wide ? null : <Brand compact />}
        <RiseIn delay={wide ? 0 : 120} style={styles.form}>
          <Tabs
            options={[t.welcome.signIn, t.welcome.signUp]}
            selected={signingUp ? 1 : 0}
            onSelect={(i) => go({ kind: i === 1 ? 'signUp' : 'signIn' })}
          />
          {emailField}
          {signingUp ? (
            newPasswordFields(t.welcome.password, () => void submit())
          ) : (
            <PasswordField
              label={t.welcome.password}
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={() => void submit()}
              isNew={false}
            />
          )}
          {blocked ? (
            <View style={[styles.waitBox, { backgroundColor: theme.backgroundSelected }]}>
              <Icon name="clock" size={18} color={theme.accent} />
              <ThemedText themeColor="accent" style={styles.flex} accessibilityLiveRegion="polite">
                {t.welcome.wait(waitText(waiting))}
              </ThemedText>
            </View>
          ) : null}
          <PressScale
            accessibilityRole="button"
            accessibilityState={{ disabled: blocked || busy, busy }}
            disabled={blocked || busy}
            onPress={() => void submit()}
            style={[
              styles.primary,
              { backgroundColor: theme.accent },
              (blocked || busy) && styles.dim,
            ]}
          >
            <ThemedText themeColor="onAccent" style={styles.primaryText}>
              {busy ? t.welcome.busy : signingUp ? t.welcome.signUpAction : t.welcome.signInAction}
            </ThemedText>
          </PressScale>
          {signingUp ? null : (
            <View style={styles.centerSelf}>
              <Button title={t.welcome.forgot} onPress={() => go({ kind: 'forgot' })} />
            </View>
          )}
        </RiseIn>
      </>
    );
  }

  const formColumn = (
    <View style={styles.inner}>
      {form}
      {problem ? (
        <ThemedText themeColor="accent" accessibilityLiveRegion="polite" style={styles.problem}>
          {problem}
        </ThemedText>
      ) : null}
      <View style={styles.safety}>
        <Icon name="lock" size={14} color={theme.textSecondary} />
        <ThemedText type="label" themeColor="textSecondary">
          {t.welcome.safety}
        </ThemedText>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, wide && styles.row, { backgroundColor: theme.background }]}
    >
      {wide ? <BrandPanel /> : null}
      <View style={styles.flex}>
        <Glow id="glowTop" color={theme.accent} style={styles.glowTop} />
        {wide ? null : (
          <Glow id="glowLeft" color={theme.period} style={styles.glowLeft} delay={1500} />
        )}
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + Spacing.five, paddingBottom: insets.bottom + Spacing.five },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {formColumn}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

/** Computer: the wine panel with the brand and three promises. */
function BrandPanel() {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <View style={[styles.panel, { backgroundColor: theme.hero }]}>
      <Glow id="panelGlow" color={theme.heroInk} style={styles.panelGlow} />
      <RiseIn style={styles.panelInner}>
        <View style={styles.brandRow}>
          <Logo light />
          <ThemedText style={[styles.brand, { color: theme.heroInk }]} accessibilityRole="header">
            Feel
          </ThemedText>
        </View>
        <ThemedText style={[styles.panelTagline, { color: theme.heroInk }]}>
          {t.welcome.tagline}
        </ThemedText>
        <View style={styles.promises}>
          {t.welcome.promises.map((promise, i) => (
            <RiseIn key={promise.title} delay={120 + i * 80} style={styles.promise}>
              <View style={[styles.promiseIcon, { borderColor: theme.heroLine }]}>
                <Icon name={PROMISE_ICONS[i] ?? 'sparkle'} size={20} color={theme.heroInk} />
              </View>
              <View style={styles.flex}>
                <ThemedText style={[styles.promiseTitle, { color: theme.heroInk }]}>
                  {promise.title}
                </ThemedText>
                <ThemedText style={{ color: theme.heroMuted }}>{promise.text}</ThemedText>
              </View>
            </RiseIn>
          ))}
        </View>
      </RiseIn>
    </View>
  );
}

/** Phone: logo, name and tagline above the form. */
function Brand({ compact }: { compact?: boolean }) {
  const { t } = useStrings();
  return (
    <RiseIn style={compact ? styles.heroCompact : styles.hero}>
      <View style={styles.brandRow}>
        <Logo />
        <ThemedText style={styles.brand} accessibilityRole="header">
          Feel
        </ThemedText>
      </View>
      <ThemedText themeColor="textSecondary" style={styles.tagline}>
        {t.welcome.tagline}
      </ThemedText>
    </RiseIn>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <RiseIn style={styles.heading}>
      <Logo />
      <ThemedText type="title" accessibilityRole="header">
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary">{text}</ThemedText>
    </RiseIn>
  );
}

/** Four bars that fill with the password's strength, and the checks with ticks. */
function StrengthMeter({ password, email }: { password: string; email: string }) {
  const { t } = useStrings();
  const theme = useTheme();
  if (password.length === 0) return null;
  const level = passwordStrength(password, email);
  const checks = passwordChecks(password, email);
  const rules: { key: keyof PasswordChecks; text: string }[] = [
    { key: 'long', text: t.welcome.rules.long(MIN_PASSWORD_LENGTH) },
    { key: 'lettersAndDigits', text: t.welcome.rules.lettersAndDigits },
    { key: 'notCommon', text: t.welcome.rules.notCommon },
    { key: 'notEmail', text: t.welcome.rules.notEmail },
  ];
  return (
    <View style={styles.meter}>
      <View
        style={styles.bars}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={t.welcome.strengthLabel(t.welcome.strength[level])}
        accessibilityValue={{ min: 0, max: 4, now: level }}
      >
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[styles.bar, { backgroundColor: i <= level ? theme.accent : theme.track }]}
          />
        ))}
      </View>
      <ThemedText type="label" themeColor={level >= 2 ? 'accent' : 'textSecondary'}>
        {t.welcome.strength[level]}
      </ThemedText>
      {rules.map((rule) => (
        <View key={rule.key} style={styles.rule}>
          <Icon
            name={checks[rule.key] ? 'check' : 'dot'}
            size={16}
            color={checks[rule.key] ? theme.accent : theme.textSecondary}
          />
          <ThemedText
            type="label"
            themeColor={checks[rule.key] ? 'text' : 'textSecondary'}
            accessibilityState={{ checked: checks[rule.key] }}
          >
            {rule.text}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

/** Sign in / Create an account, side by side; the chosen one is filled. */
function Tabs({
  options,
  selected,
  onSelect,
}: {
  options: string[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.tabs, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
    >
      {options.map((option, i) => {
        const on = i === selected;
        return (
          <View key={option} style={styles.tabSlot}>
            <PressScale
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => onSelect(i)}
              depth={0.96}
              style={[styles.tab, on && { backgroundColor: theme.accent }]}
            >
              <ThemedText
                type="label"
                style={[styles.tabText, { color: on ? theme.onAccent : theme.text }]}
              >
                {option}
              </ThemedText>
            </PressScale>
          </View>
        );
      })}
    </View>
  );
}

function Field({
  label,
  icon,
  style,
  ...rest
}: TextInputProps & { label: string; icon?: IconName }) {
  const theme = useTheme();
  return (
    <View style={styles.fieldBox}>
      <ThemedText type="label" style={styles.fieldLabel}>
        {label}
      </ThemedText>
      <View style={styles.fieldRow}>
        {icon ? (
          <View style={styles.fieldIcon} pointerEvents="none">
            <Icon name={icon} size={18} color={theme.textSecondary} />
          </View>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={theme.textSecondary}
          style={[
            styles.field,
            {
              color: theme.text,
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
            icon ? styles.withIcon : null,
            style,
          ]}
          {...rest}
        />
      </View>
    </View>
  );
}

function PasswordField({
  label,
  isNew,
  ...rest
}: TextInputProps & { label: string; isNew: boolean }) {
  const { t } = useStrings();
  const [shown, setShown] = useState(false);
  return (
    <View>
      <Field
        label={label}
        icon="lock"
        secureTextEntry={!shown}
        maxLength={128}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete={isNew ? 'new-password' : 'current-password'}
        textContentType={isNew ? 'newPassword' : 'password'}
        returnKeyType="go"
        style={styles.passwordInput}
        {...rest}
      />
      <PressScale
        accessibilityRole="button"
        onPress={() => setShown((s) => !s)}
        hitSlop={8}
        style={styles.show}
      >
        <ThemedText type="label" themeColor="accent">
          {shown ? t.welcome.hide : t.welcome.show}
        </ThemedText>
      </PressScale>
    </View>
  );
}

/** The heart logo, breathing slowly. */
function Logo({ light = false }: { light?: boolean }) {
  const theme = useTheme();
  const still = useReducedMotion();
  const breath = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    breath.set(
      withRepeat(withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [breath, still]);
  const look = useAnimatedStyle(() => ({ transform: [{ scale: 0.9 + 0.14 * breath.value }] }));
  return (
    <Animated.View
      style={[styles.logo, { backgroundColor: light ? theme.heroInk : theme.hero }, look]}
    >
      <Icon name="heart" size={32} color={light ? theme.hero : theme.heroInk} />
    </Animated.View>
  );
}

/** A soft round light floating in the background. */
function Glow({
  id,
  color,
  style,
  delay = 0,
}: {
  id: string;
  color: string;
  style: { top: number; left?: number; right?: number };
  delay?: number;
}) {
  const still = useReducedMotion();
  const drift = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    const timer = setTimeout(() => {
      drift.set(
        withRepeat(withTiming(1, { duration: 7000, easing: Easing.inOut(Easing.sin) }), -1, true),
      );
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, drift, still]);
  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: 14 * drift.value },
      { translateY: -18 * drift.value },
      { scale: 1 + 0.08 * drift.value },
    ],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.glow, style, move]}>
      <Svg width={GLOW} height={GLOW}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={0.3} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={GLOW / 2} cy={GLOW / 2} r={GLOW / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: Spacing.four },
  inner: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: Spacing.four },
  panel: { flex: 1, maxWidth: 640, overflow: 'hidden', justifyContent: 'center', padding: 56 },
  panelInner: { gap: 22, maxWidth: 460 },
  panelGlow: { top: -120, left: -120 },
  panelTagline: { fontSize: 30, lineHeight: 38, fontWeight: 700, letterSpacing: -0.6 },
  promises: { gap: 22, paddingTop: 12 },
  promise: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  promiseIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promiseTitle: { fontWeight: 700, fontSize: 17 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  hero: { gap: Spacing.three },
  heroCompact: { gap: Spacing.two },
  heading: { gap: Spacing.three },
  brand: { fontSize: 44, lineHeight: 50, fontWeight: 700, letterSpacing: -1 },
  tagline: { fontSize: 18, lineHeight: 26 },
  center: { textAlign: 'center' },
  centerSelf: { alignSelf: 'center' },
  problem: { textAlign: 'center', fontWeight: 600 },
  form: { gap: Spacing.three },
  sent: { alignItems: 'center', gap: Spacing.three },
  tabs: { flexDirection: 'row', borderRadius: 18, borderWidth: 1, padding: 4 },
  tabSlot: { flex: 1 },
  tab: { minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontWeight: 600, fontSize: 15 },
  fieldBox: { gap: Spacing.two },
  fieldLabel: { fontSize: 15, fontWeight: 600 },
  fieldRow: { justifyContent: 'center' },
  fieldIcon: { position: 'absolute', left: 16, zIndex: 1 },
  field: { height: 56, borderRadius: 18, borderWidth: 1, paddingHorizontal: 18, fontSize: 17 },
  withIcon: { paddingLeft: 46 },
  passwordInput: { paddingRight: 90 },
  show: { position: 'absolute', right: 18, bottom: 0, height: 56, justifyContent: 'center' },
  primary: { minHeight: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 17, fontWeight: 700 },
  dim: { opacity: 0.5 },
  waitBox: { flexDirection: 'row', gap: 10, alignItems: 'center', borderRadius: 16, padding: 14 },
  meter: { gap: 6 },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 6, borderRadius: 3 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  safety: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mail: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: GLOW, height: GLOW },
  glowTop: { top: -40, right: -90 },
  glowLeft: { top: 320, left: -110 },
});
