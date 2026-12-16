import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';

import { accountsConfigured } from '../data/supabase';
import { signOut, useAccount } from './use-account';

/** Me: who is signed in, and the way out. Signing in happens on the welcome screen. */
export function AccountCard() {
  const { t } = useStrings();
  const { email, ready } = useAccount();
  if (!accountsConfigured || !ready || email === null) return null;
  return (
    <Card>
      <ThemedText type="heading">{t.account.title}</ThemedText>
      <ThemedText themeColor="textSecondary">{t.account.signedInAs(email)}</ThemedText>
      <Button title={t.account.signOut} onPress={() => void signOut()} />
    </Card>
  );
}
