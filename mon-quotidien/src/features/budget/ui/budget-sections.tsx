import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { DateField } from '@/components/date-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatDate, todayIso, type IsoDate } from '@/lib/dates';
import { centsToInput, formatCents, parseEuros, sumCents } from '@/lib/money';
import { useStrings } from '@/features/language/ui/use-strings';
import type { ManualAccount } from '../data/budget-settings';
import { nextIncomeDate, type FixedCost } from '../domain';
import {
  addAccount,
  addFixedCost,
  positiveCents,
  removeAccount,
  removeFixedCost,
  setLastIncomeDate,
  updateAccount,
  updateFixedCost,
  type Removed,
} from './budget-actions';

const keepText = (text: string) => text.trim();
const asIs = (text: string) => text;

function parseDay(text: string): number | null {
  const day = Number(text.trim());
  return Number.isInteger(day) && day >= 1 && day <= 31 ? day : null;
}

function SectionHeader({ title, total }: { title: string; total?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <ThemedText type="heading" accessibilityRole="header">
        {title}
      </ThemedText>
      {total ? <ThemedText themeColor="textSecondary">{total}</ThemedText> : null}
    </View>
  );
}

interface RemovableProps {
  onRemoved: (removed: Removed) => void;
}

export function AccountsSection({
  accounts,
  onRemoved,
}: { accounts: readonly ManualAccount[] } & RemovableProps) {
  const { t, lang } = useStrings();
  const total = formatCents(sumCents(accounts.map((a) => a.balance)), lang);
  return (
    <View style={styles.section}>
      <SectionHeader title={t.budget.accounts} total={accounts.length > 0 ? total : undefined} />
      {accounts.map((account, index) => (
        <Card key={account.id}>
          <View style={styles.row}>
            <CommitField
              label={t.budget.name}
              value={account.name}
              format={asIs}
              parse={keepText}
              onCommit={(name) => updateAccount(account.id, { name })}
              placeholder={t.budget.accountPlaceholder}
              flex={3}
            />
            <CommitField
              label={t.budget.balance}
              value={account.balance}
              format={centsToInput}
              parse={parseEuros}
              onCommit={(balance) => updateAccount(account.id, { balance })}
              keyboardType="numbers-and-punctuation"
              textAlign="right"
              flex={2}
            />
          </View>
          <View style={styles.rowFooter}>
            <ThemedText type="label" themeColor="textSecondary">
              {t.budget.updated(formatDate(account.asOf))}
            </ThemedText>
            <Button
              title={t.common.remove}
              accessibilityLabel={t.common.removeNamed(account.name || t.budget.account)}
              onPress={() => onRemoved(removeAccount(account, index))}
            />
          </View>
        </Card>
      ))}
      <Button title={t.budget.addAccount} onPress={addAccount} />
    </View>
  );
}

export function FixedCostsSection({
  costs,
  onRemoved,
}: { costs: readonly FixedCost[] } & RemovableProps) {
  const { t, lang } = useStrings();
  const total = t.budget.perMonth(formatCents(sumCents(costs.map((c) => c.amount)), lang));
  return (
    <View style={styles.section}>
      <SectionHeader title={t.budget.fixedCosts} total={costs.length > 0 ? total : undefined} />
      {costs.map((cost, index) => (
        <Card key={cost.id}>
          <CommitField
            label={t.budget.name}
            value={cost.name}
            format={asIs}
            parse={keepText}
            onCommit={(name) => updateFixedCost(cost.id, { name })}
            placeholder={t.budget.costPlaceholder}
          />
          <View style={styles.row}>
            <CommitField
              label={t.budget.amount}
              value={cost.amount}
              format={centsToInput}
              parse={(text) => positiveCents(parseEuros(text))}
              onCommit={(amount) => updateFixedCost(cost.id, { amount })}
              keyboardType="decimal-pad"
              textAlign="right"
              flex={2}
            />
            <CommitField
              label={t.budget.dayOfMonth}
              value={cost.dayOfMonth}
              format={String}
              parse={parseDay}
              onCommit={(dayOfMonth) => updateFixedCost(cost.id, { dayOfMonth })}
              keyboardType="number-pad"
              textAlign="right"
              flex={1}
            />
          </View>
          <View style={styles.rowFooter}>
            <View />
            <Button
              title={t.common.remove}
              accessibilityLabel={t.common.removeNamed(cost.name || t.budget.fixedCost)}
              onPress={() => onRemoved(removeFixedCost(cost, index))}
            />
          </View>
        </Card>
      ))}
      <Button title={t.budget.addFixedCost} onPress={addFixedCost} />
    </View>
  );
}

export function IncomeSection({ lastIncomeDate }: { lastIncomeDate?: IsoDate }) {
  const { t } = useStrings();
  return (
    <View style={styles.section}>
      <SectionHeader title={t.budget.income} />
      <Card>
        <ThemedText style={styles.fieldLabel}>{t.budget.lastPayment}</ThemedText>
        <DateField
          label={t.budget.lastPayment}
          value={lastIncomeDate ?? null}
          onChange={(date) => void setLastIncomeDate(date)}
          max={todayIso()}
        />
        <ThemedText type="label" themeColor="textSecondary">
          {lastIncomeDate
            ? t.budget.nextExpected(formatDate(nextIncomeDate(lastIncomeDate)))
            : t.budget.noIncomeYet}
        </ThemedText>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldLabel: { fontWeight: 600 },
  section: {
    gap: Spacing.two,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  rowFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
