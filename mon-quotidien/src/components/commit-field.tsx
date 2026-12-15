import { useState } from 'react';
import { StyleSheet, TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface CommitFieldProps<T> {
  label: string;
  value: T;
  /** How the saved value is shown in the field. */
  format: (value: T) => string;
  /** Reads what was typed; null means "not valid", and the field goes back to the saved value. */
  parse: (text: string) => T | null;
  onCommit: (value: T) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  /** Relative width when several fields share a row. */
  flex?: number;
  textAlign?: 'left' | 'right';
}

/**
 * A labelled text field that saves when you leave it (or press return).
 * While typing, nothing is saved, so half-typed values never show up elsewhere.
 */
export function CommitField<T>({
  label,
  value,
  format,
  parse,
  onCommit,
  placeholder,
  keyboardType,
  flex = 1,
  textAlign = 'left',
}: CommitFieldProps<T>) {
  const theme = useTheme();
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const parsed = parse(draft);
    if (parsed !== null) onCommit(parsed);
    setDraft(null);
  };

  return (
    <View style={[styles.field, { flex }]}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <TextInput
        accessibilityLabel={label}
        value={draft ?? format(value)}
        onChangeText={setDraft}
        onBlur={commit}
        onSubmitEditing={commit}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        keyboardType={keyboardType}
        returnKeyType="done"
        selectTextOnFocus
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.background,
            borderColor: theme.border,
            textAlign,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
  },
});
