import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { accountsConfigured } from '../data/supabase';
import { sendSignInEmail, signInWithCode, signOut, useAccount } from './use-account';

/** Me tab: sign in to keep your data on every device. Hidden until accounts are set up. */
export function AccountCard() {
  const { t } = useStrings();
  const theme = useTheme();
  const { email, ready } = useAccount();
  const [typed, setTyped] = useState('');
  const [code, setCode] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  if (!accountsConfigured || !ready) return null;

  const input = [styles.input, { color: theme.text, borderColor: theme.border }];

  if (email) {
    return (
      <Card>
        <ThemedText type="heading">{t.account.title}</ThemedText>
        <ThemedText themeColor="textSecondary">{t.account.signedInAs(email)}</ThemedText>
        <Button title={t.account.signOut} onPress={() => void signOut()} />
      </Card>
    );
  }

  return (
    <Card>
      <ThemedText type="heading">{t.account.title}</ThemedText>
      <ThemedText themeColor="textSecondary">{t.account.intro}</ThemedText>
      {sentTo === null ? (
        <View style={styles.form}>
          <TextInput
            accessibilityLabel={t.account.email}
            placeholder={t.account.email}
            placeholderTextColor={theme.textSecondary}
            value={typed}
            onChangeText={setTyped}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            style={input}
          />
          <Button
            title={t.account.send}
            variant="primary"
            onPress={async () => {
              const ok = typed.includes('@') && (await sendSignInEmail(typed));
              setFailed(!ok);
              if (ok) setSentTo(typed.trim());
            }}
          />
        </View>
      ) : (
        <View style={styles.form}>
          <ThemedText>{t.account.sent(sentTo)}</ThemedText>
          <TextInput
            accessibilityLabel={t.account.code}
            placeholder={t.account.code}
            placeholderTextColor={theme.textSecondary}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            style={input}
          />
          <Button
            title={t.account.verify}
            variant="primary"
            onPress={async () => setFailed(!(await signInWithCode(sentTo, code)))}
          />
          <Button title={t.account.otherEmail} onPress={() => setSentTo(null)} />
        </View>
      )}
      {failed ? <ThemedText themeColor="textSecondary">{t.account.failed}</ThemedText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    fontSize: 17,
  },
});
