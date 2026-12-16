import { ScrollView, StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { greetingFor, TODAY_PARTS } from '../domain';
import { Backdrop } from './backdrop';
import { HelloPart } from './hello-part';
import { MoneyPart } from './money-part';
import { useNow, useWake } from './use-today';

/** Today on a computer: every part side by side, as a dashboard (spec 031). */
export function TodayWide() {
  const { t } = useStrings();
  const theme = useTheme();
  const now = useNow();
  const { wake } = useWake();
  const progress = useSharedValue(TODAY_PARTS.indexOf('hello'));
  const panel = [
    styles.panel,
    { backgroundColor: withAlpha(theme.backgroundElement, 0.55), borderColor: theme.border },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Backdrop progress={progress} />
      <ScrollView contentContainerStyle={styles.content}>
        <RiseIn style={styles.head}>
          <ThemedText type="label" themeColor="textSecondary">
            {t.today.title}
          </ThemedText>
          <ThemedText type="title" accessibilityRole="header">
            {wake === null ? t.today.greeting[greetingFor(now.getHours())] : t.today.helloAgain}
          </ThemedText>
        </RiseIn>
        <View style={styles.grid}>
          <RiseIn delay={80} style={[panel, styles.big]}>
            <HelloPart now={now} wake={wake} />
          </RiseIn>
          <RiseIn delay={180} style={[panel, styles.small]}>
            <MoneyPart />
          </RiseIn>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    padding: Spacing.six,
    gap: Spacing.five,
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
  },
  head: { gap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.four, alignItems: 'stretch' },
  panel: {
    borderWidth: 1,
    borderRadius: 32,
    padding: Spacing.five,
    minHeight: 460,
    justifyContent: 'center',
  },
  big: { flexGrow: 3, flexBasis: 420 },
  small: { flexGrow: 2, flexBasis: 320 },
});
