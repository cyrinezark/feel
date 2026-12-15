import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatDate, parseDate, type IsoDate } from '@/lib/dates';
import { centsToInput, formatCents, parseEuros, sumCents } from '@/lib/money';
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
  const total = formatCents(sumCents(accounts.map((a) => a.balance)));
  return (
    <View style={styles.section}>
      <SectionHeader title="Accounts" total={accounts.length > 0 ? total : undefined} />
      {accounts.map((account, index) => (
        <Card key={account.id}>
          <View style={styles.row}>
            <CommitField
              label="Name"
              value={account.name}
              format={asIs}
              parse={keepText}
              onCommit={(name) => updateAccount(account.id, { name })}
              placeholder="e.g. Revolut"
              flex={3}
            />
            <CommitField
              label="Balance (€)"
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
              Updated {formatDate(account.asOf)}
            </ThemedText>
            <Button
              title="Remove"
              accessibilityLabel={`Remove ${account.name || 'account'}`}
              onPress={() => onRemoved(removeAccount(account, index))}
            />
          </View>
        </Card>
      ))}
      <Button title="+ Add account" onPress={addAccount} />
    </View>
  );
}

export function FixedCostsSection({
  costs,
  onRemoved,
}: { costs: readonly FixedCost[] } & RemovableProps) {
  const total = `${formatCents(sumCents(costs.map((c) => c.amount)))} a month`;
  return (
    <View style={styles.section}>
      <SectionHeader title="Fixed costs" total={costs.length > 0 ? total : undefined} />
      {costs.map((cost, index) => (
        <Card key={cost.id}>
          <CommitField
            label="Name"
            value={cost.name}
            format={asIs}
            parse={keepText}
            onCommit={(name) => updateFixedCost(cost.id, { name })}
            placeholder="e.g. Rent"
          />
          <View style={styles.row}>
            <CommitField
              label="Amount (€)"
              value={cost.amount}
              format={centsToInput}
              parse={(text) => positiveCents(parseEuros(text))}
              onCommit={(amount) => updateFixedCost(cost.id, { amount })}
              keyboardType="decimal-pad"
              textAlign="right"
              flex={2}
            />
            <CommitField
              label="Day of month"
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
              title="Remove"
              accessibilityLabel={`Remove ${cost.name || 'fixed cost'}`}
              onPress={() => onRemoved(removeFixedCost(cost, index))}
            />
          </View>
        </Card>
      ))}
      <Button title="+ Add fixed cost" onPress={addFixedCost} />
    </View>
  );
}

export function IncomeSection({ lastIncomeDate }: { lastIncomeDate?: IsoDate }) {
  return (
    <View style={styles.section}>
      <SectionHeader title="CAF payment" />
      <Card>
        <CommitField<IsoDate | undefined>
          label="Last payment (DD-MM-YYYY)"
          value={lastIncomeDate}
          format={(date) => (date ? formatDate(date) : '')}
          parse={parseDate}
          onCommit={(date) => date && setLastIncomeDate(date)}
          placeholder="DD-MM-YYYY"
          keyboardType="numbers-and-punctuation"
        />
        <ThemedText type="label" themeColor="textSecondary">
          {lastIncomeDate
            ? `Next one expected on ${formatDate(nextIncomeDate(lastIncomeDate))}`
            : 'Until this is set, fixed costs are counted to the end of the month.'}
        </ThemedText>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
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
