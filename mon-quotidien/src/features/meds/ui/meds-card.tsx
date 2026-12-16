import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { formatTime, parseTime } from '@/features/reminders/domain';
import { useTheme } from '@/hooks/use-theme';

import { addMed, removeMed, useMeds } from './use-meds';

const clock = (m: number) => formatTime({ hour: Math.floor(m / 60), minute: m % 60 });

/** Me: the meds list. Added here, ticked off on Today. */
export function MedsCard() {
  const { t } = useStrings();
  const theme = useTheme();
  const { meds, loaded } = useMeds();
  const [name, setName] = useState('');
  const [time, setTime] = useState('08:00');
  if (!loaded) return null;

  const input = [styles.input, { color: theme.text, borderColor: theme.border }];
  const parsed = parseTime(time);
  const add = () => {
    if (name.trim() === '' || parsed === null) return;
    addMed(name, parsed.hour * 60 + parsed.minute).catch(() =>
      console.warn('Meds could not be saved.'),
    );
    setName('');
  };

  return (
    <Card>
      <ThemedText type="heading">{t.medsCard.title}</ThemedText>
      <ThemedText themeColor="textSecondary">{t.medsCard.intro}</ThemedText>
      {meds.length === 0 ? <ThemedText>{t.medsCard.empty}</ThemedText> : null}
      {meds.map((med) => (
        <View key={med.id} style={styles.row}>
          <ThemedText style={styles.name}>{med.name}</ThemedText>
          <ThemedText themeColor="textSecondary">{clock(med.time)}</ThemedText>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={t.common.removeNamed(med.name)}
            hitSlop={10}
            onPress={() => void removeMed(med.id)}
          >
            <ThemedText themeColor="accent">{t.common.remove}</ThemedText>
          </PressScale>
        </View>
      ))}
      <View style={styles.row}>
        <TextInput
          accessibilityLabel={t.medsCard.name}
          placeholder={t.medsCard.namePlaceholder}
          placeholderTextColor={theme.textSecondary}
          value={name}
          onChangeText={setName}
          onSubmitEditing={add}
          style={[input, styles.grow]}
        />
        <TextInput
          accessibilityLabel={t.medsCard.time}
          value={time}
          onChangeText={setTime}
          keyboardType="numbers-and-punctuation"
          style={[input, styles.time]}
        />
      </View>
      <Button title={t.medsCard.add} onPress={add} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 44 },
  name: { flex: 1, fontWeight: 600 },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: Radius.small,
    paddingHorizontal: Spacing.three,
    fontSize: 17,
  },
  grow: { flex: 1 },
  time: { width: 90, textAlign: 'center' },
});
