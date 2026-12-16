import { useEffect, useState } from 'react';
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
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { mixColors, withAlpha } from '@/lib/colors';

import { sendSignInEmail, signInWithCode } from './use-account';

const looksLikeEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());

/** The first screen when nobody is signed in: one step for new and existing accounts. */
export function WelcomeScreen() {
  const { t } = useStrings();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const field = [
    styles.field,
    { color: theme.text, backgroundColor: withAlpha(theme.backgroundElement, 0.7) },
  ];

  const send = async () => {
    if (!looksLikeEmail(email) || busy) return;
    setBusy(true);
    const ok = await sendSignInEmail(email);
    setBusy(false);
    setProblem(ok ? null : t.account.failed);
    if (ok) setSentTo(email.trim());
  };

  const verify = async () => {
    if (sentTo === null || code.trim().length < 6 || busy) return;
    setBusy(true);
    const ok = await signInWithCode(sentTo, code);
    setBusy(false);
    setProblem(ok ? null : t.welcome.wrongCode);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.screen, { backgroundColor: mixColors(theme.hero, theme.background, 0.3) }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.six, paddingBottom: insets.bottom + Spacing.five },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.inner}>
          {sentTo === null ? (
            <>
              <RiseIn style={styles.hero}>
                <Logo />
                <ThemedText type="display" accessibilityRole="header">
                  Feel
                </ThemedText>
                <ThemedText themeColor="textSecondary" style={styles.center}>
                  {t.welcome.tagline}
                </ThemedText>
              </RiseIn>
              <RiseIn delay={160} style={styles.form}>
                <TextInput
                  accessibilityLabel={t.account.email}
                  placeholder="name@example.com"
                  placeholderTextColor={theme.textSecondary}
                  value={email}
                  onChangeText={setEmail}
                  onSubmitEditing={() => void send()}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="go"
                  style={field}
                />
                <Button title={t.welcome.continue} variant="primary" onPress={() => void send()} />
                <ThemedText type="label" themeColor="textSecondary" style={styles.center}>
                  {t.welcome.sameStep}
                </ThemedText>
              </RiseIn>
            </>
          ) : (
            <>
              <RiseIn style={styles.hero}>
                <View
                  style={[
                    styles.mail,
                    { backgroundColor: withAlpha(theme.backgroundElement, 0.7) },
                  ]}
                >
                  <Icon name="mail" size={44} color={theme.accent} />
                </View>
                <ThemedText type="title" accessibilityRole="header" style={styles.center}>
                  {t.welcome.checkTitle}
                </ThemedText>
                <ThemedText themeColor="textSecondary" style={styles.center}>
                  {t.welcome.checkText(sentTo)}
                </ThemedText>
              </RiseIn>
              <RiseIn delay={160} style={styles.form}>
                <ThemedText type="label">{t.welcome.code}</ThemedText>
                <TextInput
                  accessibilityLabel={t.welcome.code}
                  placeholder="123456"
                  placeholderTextColor={theme.textSecondary}
                  value={code}
                  onChangeText={setCode}
                  onSubmitEditing={() => void verify()}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  maxLength={10}
                  style={[field, styles.code]}
                />
                <Button title={t.welcome.verify} variant="primary" onPress={() => void verify()} />
                <ThemedText type="label" themeColor="textSecondary" style={styles.center}>
                  {t.welcome.codeHint}
                </ThemedText>
                <View style={styles.centerSelf}>
                  <Button
                    title={t.account.otherEmail}
                    onPress={() => {
                      setSentTo(null);
                      setCode('');
                      setProblem(null);
                    }}
                  />
                </View>
              </RiseIn>
            </>
          )}
          {problem ? (
            <ThemedText
              themeColor="textSecondary"
              style={styles.center}
              accessibilityLiveRegion="polite"
            >
              {problem}
            </ThemedText>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
      withRepeat(withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
  }, [breath, still]);
  const look = useAnimatedStyle(() => ({ transform: [{ scale: 0.94 + 0.1 * breath.value }] }));
  return (
    <Animated.View
      style={[styles.logo, { backgroundColor: theme.accent, shadowColor: theme.accent }, look]}
    >
      <Icon name="heart" size={44} color={theme.onAccent} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: Spacing.four },
  inner: { width: '100%', maxWidth: MaxContentWidth - 120, alignSelf: 'center', gap: Spacing.five },
  hero: { alignItems: 'center', gap: Spacing.two },
  center: { textAlign: 'center' },
  centerSelf: { alignSelf: 'center' },
  form: { gap: Spacing.three },
  field: { height: 58, borderRadius: 29, paddingHorizontal: 22, fontSize: 17 },
  code: { fontSize: 24, letterSpacing: 6, textAlign: 'center' },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
    shadowOpacity: 0.45,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  mail: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
});
