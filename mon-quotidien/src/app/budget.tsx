import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components/screen';
import { UndoBar } from '@/components/undo-bar';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { undoRemove, type Removed } from '@/features/budget/ui/budget-actions';
import {
  AccountsSection,
  FixedCostsSection,
  IncomeSection,
} from '@/features/budget/ui/budget-sections';
import { useBudgetSettings } from '@/features/budget/ui/use-budget';

function removedMessage(removed: Removed): string {
  const fallback = removed.kind === 'account' ? 'account' : 'fixed cost';
  return `Removed ${removed.item.name || fallback}`;
}

export default function BudgetScreen() {
  const { settings, loaded } = useBudgetSettings();
  const [removed, setRemoved] = useState<Removed | null>(null);
  const dismiss = useCallback(() => setRemoved(null), []);
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <Screen title="Budget" subtitle="Typed in by hand until bank connection.">
        {loaded ? (
          <>
            <AccountsSection accounts={settings.accounts} onRemoved={setRemoved} />
            <FixedCostsSection costs={settings.fixedCosts} onRemoved={setRemoved} />
            <IncomeSection lastIncomeDate={settings.lastIncomeDate} />
          </>
        ) : null}
      </Screen>

      {removed ? (
        <View
          style={[styles.undo, { bottom: insets.bottom + BottomTabInset + Spacing.three }]}
          pointerEvents="box-none"
        >
          <UndoBar
            message={removedMessage(removed)}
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
  container: {
    flex: 1,
  },
  undo: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    alignSelf: 'center',
    maxWidth: MaxContentWidth,
  },
});
