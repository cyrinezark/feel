import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface UndoBarProps {
  message: string;
  undoLabel: string;
  onUndo: () => void;
  /** Called when the bar goes away on its own. */
  onDismiss: () => void;
  /** How long the bar stays, in milliseconds. */
  duration?: number;
}

/** "Removed Rent · Undo" — shown for a few seconds after something is deleted. */
export function UndoBar({ message, undoLabel, onUndo, onDismiss, duration = 8000 }: UndoBarProps) {
  const theme = useTheme();

  useEffect(() => {
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [message, onDismiss, duration]);

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.bar, { backgroundColor: theme.backgroundSelected }]}
    >
      <ThemedText style={styles.message} numberOfLines={1}>
        {message}
      </ThemedText>
      <Button title={undoLabel} onPress={onUndo} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.one,
  },
  message: {
    flex: 1,
  },
});
