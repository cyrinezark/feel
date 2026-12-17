import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Panel, PanelTitle } from '@/components/panel';
import { Screen, useDeskColumns } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { DepthSwitch } from '@/features/profile/ui/depth-switch';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';
import { formatDate, isIsoDate, todayIso, type IsoDate } from '@/lib/dates';
import { formatCents } from '@/lib/money';

import { bankApi } from '../data/bank-api';
import { disconnectBank, syncBank, type FinishResult } from '../data/bank-sync';
import type { Removed } from './budget-actions';
import { AccountsSection, FixedCostsSection, IncomeSection } from './budget-sections';
import { BankConnect } from './bank-connect';
import { GoalPanel } from './goal-panel';
import {
  LeftPanel,
  PaymentsPanel,
  SmallButton,
  SpentPanel,
  UnusualPanel,
  UpcomingPanel,
  WherePanel,
} from './money-panels';
import { useBankSync, useBudgetSettings, useMoney } from './use-budget';

type Money = ReturnType<typeof useMoney>;

const RENEW_SOON_DAYS = 14;

function timeOf(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Linked accounts with their balances, renewal date, sync and disconnect. */
function BankAccountsPanel({
  money,
  today,
  stretch,
}: {
  money: Money;
  today: IsoDate;
  stretch?: boolean;
}) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const [adding, setAdding] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [failed, setFailed] = useState(false);
  const total = money.accounts.reduce((sum, a) => sum + (a.balance ?? 0), 0);
  const day = money.validUntil?.slice(0, 10) ?? '';
  const until = isIsoDate(day) ? day : null;
  const soon =
    until !== null &&
    new Date(until).getTime() - new Date(today).getTime() <= RENEW_SOON_DAYS * 86400_000;

  const syncNow = async () => {
    setSyncing(true);
    const ok = await syncBank(bankApi, today, true).catch(() => false);
    setFailed(!ok);
    setSyncing(false);
  };

  return (
    <Panel style={stretch ? styles.stretch : undefined}>
      <PanelTitle
        icon="bank"
        right={<ThemedText style={styles.amount}>{formatCents(total, lang)}</ThemedText>}
      >
        {t.money.accounts}
      </PanelTitle>
      {money.accounts.map((a) => (
        <View key={a.uid} style={[styles.line, { borderTopColor: theme.border }]}>
          <ThemedText style={styles.flex} numberOfLines={1}>
            {a.name}{' '}
            <ThemedText type="label" themeColor="textSecondary">
              {`· ${a.bank}${a.ibanEnd ? ` ••${a.ibanEnd}` : ''}`}
            </ThemedText>
          </ThemedText>
          <ThemedText style={styles.amount}>
            {a.balance === null ? '—' : formatCents(a.balance, lang)}
          </ThemedText>
        </View>
      ))}
      {until ? (
        <ThemedText type="label" themeColor={soon ? 'text' : 'textSecondary'}>
          {soon ? t.money.renewSoon(formatDate(until)) : t.money.renew(formatDate(until))}
        </ThemedText>
      ) : null}
      {failed ? (
        <ThemedText type="label" themeColor="textSecondary">
          {t.money.syncFailed}
        </ThemedText>
      ) : null}
      <View style={styles.buttons}>
        <SmallButton
          label={syncing ? t.money.syncing : t.money.syncNow}
          primary
          onPress={() => void syncNow()}
        />
        <SmallButton label={t.money.addBank} onPress={() => setAdding(!adding)} />
        <SmallButton label={t.money.disconnect} onPress={() => setConfirming(!confirming)} />
      </View>
      {confirming ? (
        <SmallButton
          label={t.money.disconnectConfirm}
          onPress={() => {
            setConfirming(false);
            disconnectBank(bankApi).catch(() => setFailed(true));
          }}
        />
      ) : null}
      {adding || soon ? <BankConnect /> : null}
    </Panel>
  );
}

/** Shown until a bank is linked: what it brings, then the bank picker. */
function ConnectPanel() {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <View
      style={[
        styles.connect,
        { backgroundColor: withAlpha(theme.backgroundElement, 0.62), borderColor: theme.border },
      ]}
    >
      <PanelTitle icon="link">{t.money.connectTitle}</PanelTitle>
      <ThemedText themeColor="textSecondary">{t.money.connectBody}</ThemedText>
      <BankConnect />
    </View>
  );
}

function ByHand({ onRemoved }: { onRemoved: (r: Removed) => void }) {
  const { t } = useStrings();
  const { settings, loaded } = useBudgetSettings();
  if (!loaded) return null;
  return (
    <Panel>
      <PanelTitle icon="cards">{t.money.byHand}</PanelTitle>
      <ThemedText type="label" themeColor="textSecondary">
        {t.money.byHandBody}
      </ThemedText>
      <AccountsSection accounts={settings.accounts} onRemoved={onRemoved} />
      <FixedCostsSection costs={settings.fixedCosts} onRemoved={onRemoved} />
      <IncomeSection lastIncomeDate={settings.lastIncomeDate} />
    </Panel>
  );
}

/**
 * Money (spec 016), as in the prototype. With a bank linked everything fills in by itself;
 * on a computer the parts sit side by side with no empty space.
 */
export function MoneyScreen({
  flash,
  onRemoved,
}: {
  flash: FinishResult | null;
  onRemoved: (r: Removed) => void;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  const money = useMoney();
  useBankSync();
  const wide = useWide();
  const three = useDeskColumns() === 3;
  const today = todayIso();
  const [open, setOpen] = useState<string | null>(null);
  const { detailed } = useProfile();
  // Light on a phone (spec 033): left to spend and what is still to pay first; categories,
  // charts and every payment one tap away. A computer has room for everything.
  const [showAll, setShowAll] = useState(false);
  const full = detailed('money') || showAll;

  const subtitle = money.linked
    ? money.syncedAt
      ? t.money.synced(timeOf(money.syncedAt))
      : t.money.syncing
    : t.money.notLinked;

  const note = flash ? (
    <View key="flash" style={[styles.flash, { backgroundColor: withAlpha(theme.accent, 0.12) }]}>
      <ThemedText>{t.money[flash]}</ThemedText>
    </View>
  ) : null;

  if (!money.loaded)
    return (
      <Screen title={t.budget.title} tint="hero">
        {null}
      </Screen>
    );

  const left = <LeftPanel key="left" money={money} />;
  const spent = <SpentPanel key="spent" money={money} today={today} />;
  const unusual = (
    <UnusualPanel key="unusual" money={money} onSort={() => setOpen('uncategorized')} />
  );
  const where = <WherePanel key="where" money={money} today={today} open={open} onOpen={setOpen} />;
  const upcoming = <UpcomingPanel key="upcoming" left={money.left} stretch={wide} />;
  const payments = <PaymentsPanel key="payments" money={money} max={wide ? 14 : 8} />;

  if (!wide) {
    return (
      <Screen title={t.budget.title} subtitle={subtitle} tint="hero">
        {note}
        {left}
        <GoalPanel money={money} />
        {money.linked ? (
          <>
            {upcoming}
            {full ? (
              <>
                {spent}
                {unusual}
                {where}
                {payments}
              </>
            ) : null}
            <BankAccountsPanel money={money} today={today} />
            {detailed('money') ? null : (
              <SmallButton
                label={showAll ? t.money.hideDetails : t.money.showDetails}
                onPress={() => setShowAll(!showAll)}
              />
            )}
            <DepthSwitch part="money" />
          </>
        ) : (
          <>
            <ConnectPanel />
            {money.hasMoney ? upcoming : null}
            <ByHand onRemoved={onRemoved} />
          </>
        )}
      </Screen>
    );
  }

  // Computer: a top row with the two key parts, then columns of equal height.
  const accounts = <BankAccountsPanel key="accounts" money={money} today={today} stretch />;
  const columns: ReactNode[][] = money.linked
    ? three
      ? [[where, upcoming], [<GoalPanel key="goal" money={money} />, unusual, accounts], [payments]]
      : [
          [where, unusual, upcoming],
          [<GoalPanel key="goal" money={money} />, accounts, payments],
        ]
    : money.hasMoney
      ? [
          [upcoming, <GoalPanel key="goal" money={money} stretch />],
          [<ByHand key="hand" onRemoved={onRemoved} />],
        ]
      : [[<GoalPanel key="goal" money={money} />, <ByHand key="hand" onRemoved={onRemoved} />]];

  return (
    <Screen title={t.budget.title} subtitle={subtitle} tint="hero">
      <View style={styles.desk}>
        {note}
        <View style={styles.row}>
          <View style={styles.one}>{left}</View>
          <View style={styles.two}>{money.linked ? spent : <ConnectPanel />}</View>
        </View>
        <View style={styles.row}>
          {columns.map((column, i) => (
            <View key={i} style={styles.column}>
              {column}
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  desk: { gap: 14 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'stretch' },
  one: { flex: 1, minWidth: 0 },
  two: { flex: 2, minWidth: 0 },
  column: { flex: 1, gap: 14, minWidth: 0 },
  stretch: { flexGrow: 1 },
  flex: { flex: 1 },
  amount: { fontSize: 15, fontVariant: ['tabular-nums'] },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderTopWidth: 1 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  connect: { borderRadius: 30, padding: 20, gap: 12, borderWidth: 1 },
  flash: { borderRadius: 18, padding: 14 },
});
