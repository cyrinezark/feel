import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { leftToSpendHeadline } from '@/features/budget/domain';
import { useLeftToSpend } from '@/features/budget/ui/use-budget';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { formatCents } from '@/lib/money';

import { PartLink, SetUpNote, partStyles } from './part-bits';

const ARC = 'M 20 150 A 120 120 0 0 1 260 150';
const ARC_LENGTH = 377;

/** Money: what is left to spend on a half-circle gauge, or the way to set it up. */
export function MoneyPart({ active }: { active: boolean }) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const { result, hasAccounts } = useLeftToSpend();
  const ready = result !== null && hasAccounts;
  const share =
    ready && result.total > 0 ? Math.max(0, Math.min(1, result.amount / result.total)) : 0;
  const amount = result === null ? '…' : ready ? leftToSpendHeadline(result.amount, lang) : '—';

  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <View style={styles.gauge}>
          <Svg width={290} height={166} viewBox="0 0 280 160" style={styles.visible}>
            <Path d={ARC} fill="none" stroke={theme.track} strokeWidth={20} strokeLinecap="round" />
            {share > 0 ? (
              <Path
                d={ARC}
                fill="none"
                stroke={theme.accent}
                strokeWidth={20}
                strokeLinecap="round"
                strokeDasharray={`${ARC_LENGTH} ${ARC_LENGTH}`}
                strokeDashoffset={ARC_LENGTH * (1 - share)}
              />
            ) : null}
          </Svg>
          <View style={styles.inside}>
            <ThemedText type="label" themeColor="textSecondary">
              {t.budget.leftToSpend}
            </ThemedText>
            <ThemedText style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
              {amount}
            </ThemedText>
          </View>
        </View>
      </RiseIn>
      {ready ? (
        <>
          {result.perDay !== null ? (
            <RiseIn active={active} delay={80}>
              <ThemedText style={styles.perDay}>
                {t.today.money.perDay(formatCents(result.perDay, lang))}
              </ThemedText>
            </RiseIn>
          ) : null}
          {result.daysLeft !== null ? (
            <RiseIn active={active} delay={160}>
              <ThemedText themeColor="textSecondary">
                {t.today.money.daysLeft(result.daysLeft)}
              </ThemedText>
            </RiseIn>
          ) : null}
          <RiseIn active={active} delay={240}>
            <PartLink label={t.today.openMoney} href="/budget" icon="wallet" />
          </RiseIn>
        </>
      ) : result !== null ? (
        <RiseIn active={active} delay={80}>
          <SetUpNote text={t.today.money.setUpText} action={t.today.money.action} href="/budget" />
        </RiseIn>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  gauge: { width: 290, height: 166 },
  visible: { overflow: 'visible' },
  inside: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  amount: {
    fontSize: 44,
    lineHeight: 50,
    fontWeight: 700,
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  perDay: { fontSize: 22, lineHeight: 28, fontWeight: 700, textAlign: 'center' },
});
