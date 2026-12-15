import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { describeMorningReminder, formatTime, parseTime } from '../domain';
import { canNotify } from './notifications';
import { setMorningEnabled, setMorningTime, useReminders } from './use-reminders';

/** Me tab: the daily "good morning" notification. */
export function MorningReminderCard() {
  const theme = useTheme();
  const { reminders, loaded } = useReminders();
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
          <ThemedText type="heading">Morning reminder</ThemedText>
          <ThemedText themeColor="textSecondary">
            {describeMorningReminder(morning, formatTime(morning.time))}
          </ThemedText>
        </View>
        <Switch
          accessibilityLabel="Morning reminder"
          value={morning.enabled}
          onValueChange={toggle}
          trackColor={{ true: theme.accent, false: theme.backgroundSelected }}
        />
      </View>

      {morning.enabled ? (
        <CommitField
          label="Time (HH:MM)"
          value={morning.time}
          format={formatTime}
          parse={parseTime}
          onCommit={(time) => void setMorningTime(time)}
          keyboardType="numbers-and-punctuation"
        />
      ) : null}

      {refused ? (
        <ThemedText themeColor="textSecondary">
          Notifications are blocked for My Day. You can allow them in your phone settings.
        </ThemedText>
      ) : null}
      {!canNotify ? (
        <ThemedText themeColor="textSecondary">
          The web preview cannot send notifications. Try it on your phone.
        </ThemedText>
      ) : null}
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
