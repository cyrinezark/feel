import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import {
  connectPhoneCalendar,
  connectPhoneHealth,
  disconnectCalendar,
  disconnectHealth,
  useHealth,
} from './use-health';

const timeOf = (iso: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

function Row({
  icon,
  name,
  text,
  on,
  syncedAt,
  refused,
  onConnect,
  onDisconnect,
}: {
  icon: IconName;
  name: string;
  text: string;
  on: boolean;
  syncedAt: string | null;
  refused: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <View style={[styles.row, { borderTopColor: theme.border }]}>
      <View style={styles.head}>
        <Icon name={icon} size={20} color={theme.accent} />
        <ThemedText style={[styles.flex, styles.strong]}>{name}</ThemedText>
      </View>
      <ThemedText type="label" themeColor="textSecondary">
        {on ? t.connect.connected(timeOf(syncedAt)) : text}
      </ThemedText>
      {refused && !on ? (
        <ThemedText type="label" themeColor="textSecondary">
          {t.connect.refused}
        </ThemedText>
      ) : null}
      <Button
        title={on ? t.connect.disconnect : t.connect.connect}
        variant={on ? 'plain' : 'primary'}
        onPress={on ? onDisconnect : onConnect}
      />
    </View>
  );
}

/** Me › Connected (spec 034): the phone's health app (and so the watches) and calendars. */
export function ConnectionsCard() {
  const { t } = useStrings();
  const h = useHealth();
  const [refused, setRefused] = useState<'health' | 'calendar' | null>(null);
  if (!h.loaded) return null;

  const tryConnect = async (what: 'health' | 'calendar') => {
    const ok = await (what === 'health' ? connectPhoneHealth() : connectPhoneCalendar()).catch(
      () => false,
    );
    setRefused(ok ? null : what);
  };

  return (
    <Card>
      <ThemedText type="heading">{t.connect.title}</ThemedText>
      <ThemedText themeColor="textSecondary">{t.connect.intro}</ThemedText>
      {h.kind === null ? (
        <ThemedText>{t.connect.onPhone}</ThemedText>
      ) : (
        <>
          <Row
            icon="heart"
            name={t.connect.health[h.kind]}
            text={t.connect.healthText}
            on={h.connections.health}
            syncedAt={h.data.syncedAt}
            refused={refused === 'health'}
            onConnect={() => void tryConnect('health')}
            onDisconnect={() => void disconnectHealth()}
          />
          <ThemedText type="label" themeColor="textSecondary">
            {t.connect.watches}
          </ThemedText>
        </>
      )}
      {h.calendarAvailable ? (
        <Row
          icon="calendar"
          name={t.connect.calendar}
          text={t.connect.calendarText}
          on={h.connections.calendar}
          syncedAt={h.calendar.syncedAt}
          refused={refused === 'calendar'}
          onConnect={() => void tryConnect('calendar')}
          onDisconnect={() => void disconnectCalendar()}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  strong: { fontWeight: 600 },
  row: { gap: 6, paddingTop: 12, borderTopWidth: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
