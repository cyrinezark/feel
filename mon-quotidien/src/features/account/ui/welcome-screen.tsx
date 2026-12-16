import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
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
import { Icon } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { sendPasswordReset, setNewPassword, signInWithPassword, signUp } from './use-account';

const looksLikeEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
const MIN_PASSWORD = 8;
const GLOW = 360;

type Step =
  | { kind: 'signIn' }
  | { kind: 'signUp' }
  | { kind: 'forgot' }
  | { kind: 'sent'; email: string; why: 'confirm' | 'reset' };

interface WelcomeScreenProps {
  /** True after a "reset your password" link: only the new password is asked. */
  recovering?: boolean;
}

/** The first screen when nobody is signed in: sign in, create an account, or reset a password. */
export function WelcomeScreen({ recovering = false }: WelcomeScreenProps) {
  const { t } = useStrings();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>({ kind: 'signIn' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const go = (next: Step) => {
    setProblem(null);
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
    const result = await request();
    setBusy(false);
    setProblem(result);
  };

  const checkEmail = () => (looksLikeEmail(email) ? null : t.welcome.badEmail);
  const checkBoth = () =>
    checkEmail() ?? (password.length < MIN_PASSWORD ? t.welcome.tooShort : null);

  const submitSignIn = () =>
    run(checkBoth, async () => {
      const result = await signInWithPassword(email, password);
      if (result === 'ok') return null;
      if (result === 'wrong') return t.welcome.wrong;
      if (result === 'unconfirmed') return t.welcome.unconfirmed;
      return t.welcome.failed;
    });

  const submitSignUp = () =>
    run(checkBoth, async () => {
      const result = await signUp(email, password);
      if (result === 'confirm') setStep({ kind: 'sent', email: email.trim(), why: 'confirm' });
      if (result === 'exists') return t.welcome.exists;
      if (result === 'failed') return t.welcome.failed;
      return null;
    });

  const submitForgot = () =>
    run(checkEmail, async () => {
      const ok = await sendPasswordReset(email);
      if (ok) setStep({ kind: 'sent', email: email.trim(), why: 'reset' });
      return ok ? null : t.welcome.failed;
    });

  const submitNewPassword = () =>
    run(
      () => (password.length < MIN_PASSWORD ? t.welcome.tooShort : null),
      async () => ((await setNewPassword(password)) ? null : t.welcome.failed),
    );

  const emailField = (
    <Field
      label={t.welcome.email}
      value={email}
      onChangeText={setEmail}
      placeholder="name@example.com"
      keyboardType="email-address"
      autoCapitalize="none"
      autoComplete="email"
      textContentType="emailAddress"
      returnKeyType="next"
    />
  );

  let body: React.ReactNode;
  if (recovering) {
    body = (
      <>
        <Heading title={t.welcome.newPasswordTitle} text={t.welcome.newPasswordText} />
        <RiseIn delay={160} style={styles.form}>
          <PasswordField
            label={t.welcome.newPassword}
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={() => void submitNewPassword()}
            isNew
          />
          <Button
            title={t.welcome.save}
            variant="primary"
            onPress={() => void submitNewPassword()}
          />
        </RiseIn>
      </>
    );
  } else if (step.kind === 'sent') {
    body = (
      <RiseIn style={styles.sent}>
        <View style={[styles.mail, { backgroundColor: theme.backgroundSelected }]}>
          <Icon name="mail" size={40} color={theme.accent} />
        </View>
        <ThemedText type="title" accessibilityRole="header" style={styles.center}>
          {t.welcome.sentTitle}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {step.why === 'confirm'
            ? t.welcome.confirmText(step.email)
            : t.welcome.resetText(step.email)}
        </ThemedText>
        <Button title={t.welcome.backToSignIn} onPress={() => go({ kind: 'signIn' })} />
      </RiseIn>
    );
  } else if (step.kind === 'forgot') {
    body = (
      <>
        <Heading title={t.welcome.forgotTitle} text={t.welcome.forgotText} />
        <RiseIn delay={160} style={styles.form}>
          {emailField}
          <Button
            title={t.welcome.sendReset}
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
    body = (
      <>
        <RiseIn style={styles.hero}>
          <Logo />
          <ThemedText style={styles.brand} accessibilityRole="header">
            Feel
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.tagline}>
            {t.welcome.tagline}
          </ThemedText>
        </RiseIn>
        <RiseIn delay={160} style={styles.form}>
          <Tabs
            options={[t.welcome.signIn, t.welcome.signUp]}
            selected={signingUp ? 1 : 0}
            onSelect={(i) => go({ kind: i === 1 ? 'signUp' : 'signIn' })}
          />
          {emailField}
          <PasswordField
            label={t.welcome.password}
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={() => void submit()}
            isNew={signingUp}
          />
          {signingUp ? (
            <ThemedText type="label" themeColor="textSecondary">
              {t.welcome.passwordHint}
            </ThemedText>
          ) : null}
          <Button
            title={signingUp ? t.welcome.signUpAction : t.welcome.signInAction}
            variant="primary"
            onPress={() => void submit()}
          />
          {signingUp ? null : (
            <View style={styles.centerSelf}>
              <Button title={t.welcome.forgot} onPress={() => go({ kind: 'forgot' })} />
            </View>
          )}
        </RiseIn>
      </>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      <Glow id="glowTop" color={theme.accent} style={styles.glowTop} />
      <Glow id="glowLeft" color={theme.period} style={styles.glowLeft} delay={1500} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.five, paddingBottom: insets.bottom + Spacing.five },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.inner}>
          {body}
          {problem ? (
            <ThemedText themeColor="accent" accessibilityLiveRegion="polite" style={styles.problem}>
              {problem}
            </ThemedText>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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

function Field({ label, style, ...rest }: TextInputProps & { label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.fieldBox}>
      <ThemedText type="label" style={styles.fieldLabel}>
        {label}
      </ThemedText>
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
          style,
        ]}
        {...rest}
      />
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
        secureTextEntry={!shown}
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
function Logo() {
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
    <Animated.View style={[styles.logo, { backgroundColor: theme.hero }, look]}>
      <Icon name="heart" size={36} color={theme.heroInk} />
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
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: Spacing.four },
  inner: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: Spacing.four },
  hero: { gap: Spacing.three },
  heading: { gap: Spacing.three },
  brand: { fontSize: 44, lineHeight: 48, fontWeight: 700, letterSpacing: -1 },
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
  field: { height: 56, borderRadius: 18, borderWidth: 1, paddingHorizontal: 18, fontSize: 17 },
  passwordInput: { paddingRight: 90 },
  show: { position: 'absolute', right: 18, bottom: 0, height: 56, justifyContent: 'center' },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mail: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: GLOW, height: GLOW },
  glowTop: { top: -40, right: -90 },
  glowLeft: { top: 320, left: -110 },
});
