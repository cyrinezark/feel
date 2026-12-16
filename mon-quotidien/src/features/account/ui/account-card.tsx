import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { accountsConfigured } from '../data/supabase';
import { passwordOk } from '../domain';
import {
  changePassword,
  deleteAccount,
  signOut,
  signOutEverywhere,
  useAccount,
} from './use-account';

type Open = 'none' | 'password' | 'delete';

/** Me: who is signed in, the password, signing out (here or everywhere) and deleting. */
export function AccountCard() {
  const { t } = useStrings();
  const a = t.account;
  const theme = useTheme();
  const { email, ready } = useAccount();
  const [open, setOpen] = useState<Open>('none');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [word, setWord] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!accountsConfigured || !ready || email === null) return null;
  const typed = word.trim().toUpperCase() === a.deleteWord;

  const toggle = (which: Open) => {
    setMessage(null);
    setCurrent('');
    setNext('');
    setWord('');
    setOpen(open === which ? 'none' : which);
  };

  const once = async (work: () => Promise<string | null>) => {
    if (busy) return;
    setBusy(true);
    setMessage(await work());
    setBusy(false);
  };

  const input = [
    styles.input,
    { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
  ];

  return (
    <Card>
      <ThemedText type="heading">{a.title}</ThemedText>
      <ThemedText themeColor="textSecondary">{a.signedInAs(email)}</ThemedText>

      <View style={styles.row}>
        <Icon name="shield" size={18} color={theme.accent} />
        <ThemedText style={styles.bold}>{a.securityTitle}</ThemedText>
      </View>

      <Button title={a.changePassword} onPress={() => toggle('password')} />
      {open === 'password' ? (
        <View style={styles.box}>
          <TextInput
            accessibilityLabel={a.currentPassword}
            placeholder={a.currentPassword}
            placeholderTextColor={theme.textSecondary}
            secureTextEntry
            autoComplete="current-password"
            value={current}
            onChangeText={setCurrent}
            style={input}
          />
          <TextInput
            accessibilityLabel={a.newPassword}
            placeholder={a.newPassword}
            placeholderTextColor={theme.textSecondary}
            secureTextEntry
            autoComplete="new-password"
            value={next}
            onChangeText={setNext}
            style={input}
          />
          <ThemedText type="label" themeColor="textSecondary">
            {t.welcome.passwordHint}
          </ThemedText>
          <Button
            title={busy ? t.welcome.busy : a.savePassword}
            variant="primary"
            onPress={() =>
              void once(async () => {
                if (!passwordOk(next, email)) return t.welcome.weak;
                const result = await changePassword(current, next);
                if (result === 'ok') {
                  setOpen('none');
                  return a.passwordChanged;
                }
                if (result === 'wrongCurrent') return a.wrongCurrent;
                if (result === 'weak') return t.welcome.weak;
                if (result === 'wait') return t.welcome.wait('…');
                return a.failed;
              })
            }
          />
        </View>
      ) : null}

      <Button
        title={a.signOutEverywhere}
        onPress={() =>
          void once(async () => ((await signOutEverywhere()) ? a.signedOutEverywhere : a.failed))
        }
      />
      <Button title={a.signOut} onPress={() => void signOut()} />

      <PressScale accessibilityRole="button" onPress={() => toggle('delete')} style={styles.danger}>
        <ThemedText themeColor="textSecondary" style={styles.underline}>
          {a.deleteAccount}
        </ThemedText>
      </PressScale>
      {open === 'delete' ? (
        <View style={[styles.box, { borderColor: theme.accent }, styles.dangerBox]}>
          <ThemedText>{a.deleteWarning}</ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {a.deleteTypeHint(a.deleteWord)}
          </ThemedText>
          <TextInput
            accessibilityLabel={a.deleteTypeHint(a.deleteWord)}
            autoCapitalize="characters"
            autoCorrect={false}
            value={word}
            onChangeText={setWord}
            style={input}
          />
          <View style={styles.row}>
            <Button title={a.cancel} onPress={() => toggle('delete')} />
            <PressScale
              accessibilityRole="button"
              accessibilityState={{ disabled: !typed }}
              disabled={!typed}
              onPress={() => void once(async () => ((await deleteAccount()) ? null : a.failed))}
              style={[styles.deleteButton, { backgroundColor: theme.accent }, !typed && styles.dim]}
            >
              <ThemedText themeColor="onAccent" style={styles.bold}>
                {a.deleteConfirm}
              </ThemedText>
            </PressScale>
          </View>
        </View>
      ) : null}

      {message ? (
        <ThemedText themeColor="accent" accessibilityLiveRegion="polite">
          {message}
        </ThemedText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  bold: { fontWeight: 600 },
  box: { gap: 10 },
  dangerBox: { borderWidth: 1, borderRadius: 16, padding: 14 },
  input: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  danger: { alignSelf: 'flex-start', paddingVertical: 6 },
  underline: { textDecorationLine: 'underline' },
  deleteButton: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    justifyContent: 'center',
  },
  dim: { opacity: 0.4 },
});
