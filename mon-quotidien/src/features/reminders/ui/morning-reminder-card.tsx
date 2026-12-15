import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { useStrings } from '@/features/language/ui/use-strings';
import { describeMorningReminder, formatTime, parseTime } from '../domain';
import { canNotify } from './notifications';
import { setMorningEnabled, setMorningTime, useReminders } from './use-reminders';

/** Me tab: the daily "good morning" notification. */
export function MorningReminderCard() {
  const theme = useTheme();
  const { reminders, loaded } = useReminders();
  const { t, lang } = useStrings();
  const [refused, setRefused] = useState(false);
  if (!loaded) return null;
  const { morning } = reminders;

  const toggle = async (enabled: boolean) => {
    setRefused(!(await setMorningEnabled(enabled)));
  };

  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.text}>
          <ThemedText type="heading">{t.reminder.title}</ThemedText>
          <ThemedText themeColor="textSecondary">
            {describeMorningReminder(morning, formatTime(morning.time), lang)}
          </ThemedText>
        </View>
        <Switch
          accessibilityLabel={t.reminder.title}
          value={morning.enabled}
          onValueChange={toggle}
          trackColor={{ true: theme.accent, false: theme.backgroundSelected }}
        />
      </View>

      {morning.enabled ? (
        <CommitField
          label={t.reminder.time}
          value={morning.time}
          format={formatTime}
          parse={parseTime}
          onCommit={(time) => void setMorningTime(time)}
          keyboardType="numbers-and-punctuation"
        />
      ) : null}

      {refused ? <ThemedText themeColor="textSecondary">{t.reminder.blocked}</ThemedText> : null}
      {!canNotify ? <ThemedText themeColor="textSecondary">{t.reminder.webOnly}</ThemedText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  text: {
    flex: 1,
    gap: Spacing.one,
  },
});
