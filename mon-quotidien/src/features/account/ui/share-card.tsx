import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useStore } from '@/hooks/use-store';
import { useTheme } from '@/hooks/use-theme';

import { shareStore } from '../data/share-store';
import { accountsConfigured } from '../data/supabase';
import { canInvite, normalizeCode, others, showCode } from '../domain';
import { inviteToShare, joinShare, leaveShare, useAccount } from './use-account';

/** Me › Sharing the home (spec 030): invite with a code, join with one, or stop. */
export function ShareCard() {
  const { t } = useStrings();
  const s = t.share;
  const theme = useTheme();
  const { email, ready } = useAccount();
  const share = useStore(shareStore);
  const { profile } = useProfile();
  const [code, setCode] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!accountsConfigured || !ready || email === null || !share.loaded) return null;

  const state = share.value;
  const names = others(state);
  const myName = profile.name || email.split('@')[0] || '';

  const once = async (work: () => Promise<string | null>) => {
    if (busy) return;
    setBusy(true);
    setMessage(await work().catch(() => s.failed));
    setBusy(false);
  };

  const invite = () =>
    once(async () => {
      const result = await inviteToShare(myName);
      if ('code' in result) {
        setCode(result.code);
        return null;
      }
      return result.error === 'full' ? s.full : s.failed;
    });

  const join = () =>
    once(async () => {
      const valid = normalizeCode(typed);
      if (!valid) return s.badCode;
      const result = await joinShare(valid, myName);
      if (result === 'ok') {
        setTyped('');
        return s.joined;
      }
      return { badCode: s.badCode, full: s.full, already: s.already, failed: s.failed }[result];
    });

  const leave = () =>
    once(async () => {
      const ok = await leaveShare();
      setLeaving(false);
      setCode(null);
      return ok ? null : s.failed;
    });

  return (
    <Card>
      <ThemedText type="heading">{s.title}</ThemedText>
      <ThemedText themeColor="textSecondary">{s.intro}</ThemedText>
      <ThemedText type="label" themeColor="textSecondary">
        {s.whatIsShared}
      </ThemedText>

      {names.length > 0 ? (
        <ThemedText style={styles.strong}>{s.withPeople(names.join(', '))}</ThemedText>
      ) : null}

      {code ? (
        <View style={[styles.code, { borderColor: theme.accent }]}>
          <ThemedText style={styles.codeText} selectable>
            {showCode(code)}
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {s.inviteText(showCode(code))}
          </ThemedText>
        </View>
      ) : canInvite(state) ? (
        <Button title={s.invite} onPress={() => void invite()} />
      ) : null}

      {state.shareId === null ? (
        <View style={styles.join}>
          <TextInput
            accessibilityLabel={s.codeLabel}
            placeholder={s.codeLabel}
            placeholderTextColor={theme.textSecondary}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={12}
            style={[
              styles.input,
              { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
            ]}
          />
          <Button title={s.join} variant="plain" onPress={() => void join()} />
        </View>
      ) : leaving ? (
        <View style={styles.join}>
          <ThemedText themeColor="textSecondary">{s.leaveSure}</ThemedText>
          <Button title={s.leaveYes} onPress={() => void leave()} />
          <Button title={s.cancel} variant="plain" onPress={() => setLeaving(false)} />
        </View>
      ) : (
        <Button title={s.leave} variant="plain" onPress={() => setLeaving(true)} />
      )}

      {message ? <ThemedText accessibilityLiveRegion="polite">{message}</ThemedText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  strong: { fontWeight: 600 },
  code: { borderWidth: 2, borderRadius: 16, padding: 14, gap: 6, alignItems: 'center' },
  codeText: { fontSize: 30, lineHeight: 36, fontWeight: 700, letterSpacing: 4 },
  join: { gap: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    letterSpacing: 2,
  },
});
