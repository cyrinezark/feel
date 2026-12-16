import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { PressScale } from './press-scale';
import { ThemedText } from './themed-text';

/** A rounded choice; filled when chosen. */
export function Chip({
  label,
  on,
  onPress,
  role = 'radio',
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  role?: 'radio' | 'checkbox';
}) {
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole={role}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      depth={0.92}
      style={[
        styles.chip,
        {
          borderColor: on ? theme.accent : theme.border,
          backgroundColor: on ? theme.accent : theme.background,
        },
      ]}
    >
      <ThemedText style={[styles.chipText, { color: on ? theme.onAccent : theme.text }]}>
        {`${on && role === 'checkbox' ? '✓ ' : ''}${label}`}
      </ThemedText>
    </PressScale>
  );
}

/** One choice among a few; tapping the chosen one again clears it. */
export function Chips<K extends string>({
  options,
  labels,
  selected,
  onPick,
}: {
  options: readonly K[];
  labels: Record<K, string>;
  selected: K | null;
  onPick: (value: K | null) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.chips}>
      {options.map((option) => (
        <Chip
          key={option}
          label={labels[option]}
          on={selected === option}
          onPress={() => onPick(selected === option ? null : option)}
        />
      ))}
    </View>
  );
}

/** Several choices that can all be on. */
export function CheckChips<K extends string>({
  options,
  labels,
  selected,
  onToggle,
}: {
  options: readonly K[];
  labels: Record<K, string>;
  selected: readonly K[];
  onToggle: (value: K) => void;
}) {
  return (
    <View style={styles.chips}>
      {options.map((option) => (
        <Chip
          key={option}
          label={labels[option]}
          on={selected.includes(option)}
          role="checkbox"
          onPress={() => onToggle(option)}
        />
      ))}
    </View>
  );
}

/** − value + */
export function Stepper({
  value,
  less,
  more,
  onLess,
  onMore,
}: {
  value: string;
  less: string;
  more: string;
  onLess: () => void;
  onMore: () => void;
}) {
  const theme = useTheme();
  const round = [styles.round, { borderColor: theme.border, backgroundColor: theme.background }];
  return (
    <View style={styles.stepper}>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={less}
        onPress={onLess}
        style={round}
      >
        <ThemedText style={styles.bold}>−</ThemedText>
      </PressScale>
      <ThemedText style={styles.stepValue}>{value}</ThemedText>
      <PressScale
        accessibilityRole="button"
        accessibilityLabel={more}
        onPress={onMore}
        style={round}
      >
        <ThemedText style={styles.bold}>+</ThemedText>
      </PressScale>
    </View>
  );
}

export const choiceStyles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

const styles = StyleSheet.create({
  chips: choiceStyles.chips,
  chip: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 21,
    borderWidth: 1,
    justifyContent: 'center',
  },
  chipText: { fontSize: 15 },
  bold: { fontWeight: 600 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    minWidth: 72,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 700,
    fontVariant: ['tabular-nums'],
  },
});
