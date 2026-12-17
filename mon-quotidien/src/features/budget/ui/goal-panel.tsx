import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Chip } from '@/components/choice';
import { Panel, PanelTitle } from '@/components/panel';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useStore } from '@/hooks/use-store';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';
import { centsToInput, formatCents, parseEuros } from '@/lib/money';

import { goalStore } from '../data/goal-store';
import { goalShare, makeGoal, savedSoFar } from '../domain';
import { SmallButton } from './money-panels';
import type { useMoney } from './use-budget';

type Money = ReturnType<typeof useMoney>;

function Field({
  label,
  value,
  onChange,
  numeric,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  numeric?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        maxLength={40}
        style={[
          styles.input,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: withAlpha(theme.backgroundElement, 0.62),
          },
        ]}
      />
    </View>
  );
}

/**
 * One optional savings goal under "left to spend" (spec 033). With a bank linked, a savings
 * account fills it by itself; otherwise the amount is typed.
 */
export function GoalPanel({ money, stretch }: { money: Money; stretch?: boolean }) {
  const { t, lang } = useStrings();
  const theme = useTheme();
  const g = t.money.goal;
  const { value: goal } = useStore(goalStore);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState('');
  const [account, setAccount] = useState<string | null>(null);

  const balances: Record<string, number> = {};
  for (const a of money.accounts) if (a.balance !== null) balances[a.uid] = a.balance;

  const startEdit = () => {
    setName(goal?.name ?? '');
    setTarget(goal ? centsToInput(goal.target) : '');
    setSaved(goal ? centsToInput(goal.saved) : '');
    setAccount(goal?.accountUid ?? null);
    setEditing(true);
  };
  const save = () => {
    const next = makeGoal({
      name,
      target: parseEuros(target),
      accountUid: account,
      saved: account === null ? parseEuros(saved) : 0,
    });
    if (next === null) return;
    void goalStore.update(() => next);
    setEditing(false);
  };

  if (editing)
    return (
      <Panel style={stretch ? styles.grow : undefined}>
        <PanelTitle icon="sparkle">{g.add.replace('+ ', '')}</PanelTitle>
        <Field label={g.name} value={name} onChange={setName} />
        <Field label={g.target} value={target} onChange={setTarget} numeric />
        {money.accounts.length > 0 ? (
          <>
            <ThemedText type="label" themeColor="textSecondary">
              {g.from}
            </ThemedText>
            <View style={styles.wrap}>
              <Chip label={g.byHand} on={account === null} onPress={() => setAccount(null)} />
              {money.accounts.map((a) => (
                <Chip
                  key={a.uid}
                  label={a.name}
                  on={account === a.uid}
                  onPress={() => setAccount(a.uid)}
                />
              ))}
            </View>
          </>
        ) : null}
        {account === null ? (
          <Field label={g.saved} value={saved} onChange={setSaved} numeric />
        ) : null}
        <View style={styles.wrap}>
          <SmallButton label={g.save} primary onPress={save} />
          <SmallButton label={t.mind.cancel} onPress={() => setEditing(false)} />
          {goal ? (
            <SmallButton
              label={g.remove}
              onPress={() => {
                void goalStore.update(() => null);
                setEditing(false);
              }}
            />
          ) : null}
        </View>
      </Panel>
    );

  if (goal === null)
    return (
      <PressScale
        accessibilityRole="button"
        onPress={startEdit}
        style={[styles.add, { borderColor: theme.border }]}
      >
        <ThemedText style={styles.strong}>{g.add}</ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          {g.addHint}
        </ThemedText>
      </PressScale>
    );

  const part = goalShare(goal, balances);
  const percent = `${Math.round(part * 100)}${lang === 'fr' ? '\u00a0' : ''}%`;
  const from = money.accounts.find((a) => a.uid === goal.accountUid);
  return (
    <Panel style={stretch ? styles.grow : undefined}>
      <PanelTitle icon="sparkle" right={<SmallButton label={g.edit} onPress={startEdit} />}>
        {g.title(goal.name)}
      </PanelTitle>
      <View
        accessible
        accessibilityLabel={`${g.title(goal.name)}: ${Math.round(part * 100)}%`}
        style={[styles.track, { backgroundColor: theme.border }]}
      >
        <View style={[styles.fill, { width: `${part * 100}%`, backgroundColor: theme.accent }]} />
      </View>
      <View style={styles.between}>
        <ThemedText>
          {g.progress(
            formatCents(savedSoFar(goal, balances), lang),
            formatCents(goal.target, lang),
          )}
        </ThemedText>
        <ThemedText style={styles.strong}>{percent}</ThemedText>
      </View>
      {from ? (
        <ThemedText type="label" themeColor="textSecondary">
          {g.fromAccount(from.name)}
        </ThemedText>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  grow: { flexGrow: 1 },
  strong: { fontWeight: 600 },
  field: { gap: 4 },
  input: { height: 46, borderRadius: 16, borderWidth: 1, paddingHorizontal: 12, fontSize: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  add: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 24, padding: 16, gap: 4 },
  track: { height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
