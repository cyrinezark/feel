import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { UndoBar } from '@/components/undo-bar';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { bankApi } from '@/features/budget/data/bank-api';
import { finishBankConnection, type FinishResult } from '@/features/budget/data/bank-sync';
import { undoRemove, type Removed } from '@/features/budget/ui/budget-actions';
import { MoneyScreen } from '@/features/budget/ui/money-screen';
import { useStrings } from '@/features/language/ui/use-strings';
import { todayIso } from '@/lib/dates';
import type { Strings } from '@/lib/i18n';

function removedMessage(removed: Removed, t: Strings): string {
  const fallback = removed.kind === 'account' ? t.budget.account : t.budget.fixedCost;
  return t.budget.removed(removed.item.name || fallback);
}

/** Each return from the bank is handled once, even if the screen draws twice. */
const handled = new Set<string>();

export default function BudgetScreen() {
  const [removed, setRemoved] = useState<Removed | null>(null);
  const [flash, setFlash] = useState<FinishResult | null>(null);
  const dismiss = useCallback(() => setRemoved(null), []);
  const insets = useSafeAreaInsets();
  const { t } = useStrings();
  // Back from the bank: ?code=…&state=… (or ?error=…&state=…).
  const back = useLocalSearchParams<{ code?: string; state?: string; error?: string }>();

  useEffect(() => {
    const { state, code, error } = back;
    if (!state || handled.has(state)) return;
    handled.add(state);
    finishBankConnection(bankApi, { state, code, error }, todayIso())
      .then(setFlash)
      .catch(() => setFlash('failed'))
      // The code is single-use: take it out of the address.
      .finally(() => router.setParams({ code: undefined, state: undefined, error: undefined }));
  }, [back]);

  return (
    <View style={styles.container}>
      <MoneyScreen flash={flash} onRemoved={setRemoved} />
      {removed ? (
        <View
          style={[styles.undo, { bottom: insets.bottom + BottomTabInset + Spacing.three }]}
          pointerEvents="box-none"
        >
          <UndoBar
            message={removedMessage(removed, t)}
            undoLabel={t.common.undo}
            onUndo={() => {
              undoRemove(removed);
              setRemoved(null);
            }}
            onDismiss={dismiss}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  undo: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    alignSelf: 'center',
    maxWidth: MaxContentWidth,
  },
});
