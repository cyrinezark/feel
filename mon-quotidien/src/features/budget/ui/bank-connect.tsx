import { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, StyleSheet, TextInput, View } from 'react-native';

import { Chips } from '@/components/choice';
import { Icon } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { accountsConfigured } from '@/features/account/data/supabase';
import { useAccount } from '@/features/account/ui/use-account';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { isRecord } from '@/lib/guards';
import { withAlpha } from '@/lib/colors';

import { bankApi } from '../data/bank-api';
import { startBankConnection } from '../data/bank-sync';

const COUNTRIES = ['FR', 'BE', 'ES', 'IT', 'DE', 'NL', 'PT', 'IE', 'LT'] as const;
type Country = (typeof COUNTRIES)[number];

/** Where the bank sends the person back: this same Money page. */
export function bankReturnUrl(): string {
  if (Platform.OS === 'web') {
    return window.location.origin + window.location.pathname.replace(/\/+$/, '');
  }
  return 'https://cyrinezark.github.io/feel/budget';
}

export interface BankChoice {
  name: string;
  logo: string;
  maxDays: number;
}

export function readBanks(answer: unknown): BankChoice[] {
  if (!isRecord(answer) || !Array.isArray(answer.banks)) return [];
  return answer.banks.flatMap((b): BankChoice[] => {
    if (!isRecord(b) || typeof b.name !== 'string') return [];
    return [
      {
        name: b.name,
        logo: typeof b.logo === 'string' ? b.logo : '',
        maxDays: typeof b.maxDays === 'number' ? b.maxDays : 90,
      },
    ];
  });
}

/**
 * Picking a bank (spec 016): country, then search, then one tap opens the bank's own page.
 * Feel never sees the bank password.
 */
export function BankConnect({ onOpening }: { onOpening?: () => void }) {
  const { t } = useStrings();
  const theme = useTheme();
  const { email } = useAccount();
  const [country, setCountry] = useState<Country>('FR');
  const [query, setQuery] = useState('');
  const [banks, setBanks] = useState<{ country: Country; list: BankChoice[] } | null>(null);
  const [error, setError] = useState(false);
  const [opening, setOpening] = useState(false);
  const canConnect = accountsConfigured && email !== null;

  useEffect(() => {
    if (!canConnect) return;
    let live = true;
    bankApi
      .banks(country)
      .then((answer) => {
        if (live) setBanks({ country, list: readBanks(answer) });
      })
      .catch(() => {
        if (live) setError(true);
      });
    return () => {
      live = false;
    };
  }, [country, canConnect]);

  const shown = useMemo(() => {
    const words = query.trim().toLocaleLowerCase('fr');
    const list = banks?.country === country ? banks.list : [];
    return list.filter((b) => b.name.toLocaleLowerCase('fr').includes(words)).slice(0, 30);
  }, [banks, country, query]);

  if (!canConnect) {
    return <ThemedText themeColor="textSecondary">{t.money.needsAccount}</ThemedText>;
  }

  const open = async (bank: BankChoice) => {
    setOpening(true);
    onOpening?.();
    try {
      const url = await startBankConnection(bankApi, {
        bank: bank.name,
        country,
        maxDays: bank.maxDays,
        redirectUrl: bankReturnUrl(),
      });
      if (Platform.OS === 'web') window.location.assign(url);
      else await Linking.openURL(url);
    } catch {
      setOpening(false);
      setError(true);
    }
  };

  const loading = banks?.country !== country && !error;

  return (
    <View style={styles.box}>
      <ThemedText type="label" themeColor="textSecondary">
        {t.money.country}
      </ThemedText>
      <Chips
        options={COUNTRIES}
        labels={t.money.countries}
        selected={country}
        onPick={(c) => {
          if (c) setCountry(c);
          setError(false);
        }}
      />
      <View style={[styles.search, { backgroundColor: withAlpha(theme.backgroundElement, 0.8) }]}>
        <Icon name="bank" size={18} color={theme.textSecondary} />
        <TextInput
          accessibilityLabel={t.money.searchBank}
          placeholder={t.money.searchBank}
          placeholderTextColor={theme.textSecondary}
          value={query}
          onChangeText={setQuery}
          style={[styles.input, { color: theme.text }]}
          autoCorrect={false}
        />
      </View>
      {opening ? <ThemedText themeColor="textSecondary">{t.money.opening}</ThemedText> : null}
      {error ? <ThemedText themeColor="textSecondary">{t.money.failed}</ThemedText> : null}
      {loading ? <ThemedText themeColor="textSecondary">{t.money.loadingBanks}</ThemedText> : null}
      {!loading && !error && shown.length === 0 ? (
        <ThemedText themeColor="textSecondary">{t.money.noBanks}</ThemedText>
      ) : null}
      <View style={styles.list}>
        {shown.map((bank) => (
          <PressScale
            key={bank.name}
            accessibilityRole="button"
            accessibilityLabel={bank.name}
            disabled={opening}
            onPress={() => void open(bank)}
            style={[styles.bank, { borderColor: theme.border }]}
          >
            <ThemedText style={styles.bankName} numberOfLines={1}>
              {bank.name}
            </ThemedText>
            <Icon name="link" size={16} color={theme.accent} />
          </PressScale>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 46,
  },
  input: { flex: 1, fontSize: 16, height: 46 },
  list: { gap: 6 },
  bank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  bankName: { flex: 1, fontSize: 15 },
});
