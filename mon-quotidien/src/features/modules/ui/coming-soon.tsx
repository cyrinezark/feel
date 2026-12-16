import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { RiseIn } from '@/components/rise-in';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import type { ThemeColor } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

export type ComingModule = 'food' | 'body' | 'mind' | 'home';

const LOOK: Record<ComingModule, { icon: IconName; tint: ThemeColor }> = {
  food: { icon: 'bowl', tint: 'tint1' },
  body: { icon: 'wave', tint: 'tint3' },
  mind: { icon: 'heart', tint: 'tint2' },
  home: { icon: 'home', tint: 'tint4' },
};

/** A section of the bottom bar that is not built yet: says honestly what is coming. */
export function ComingSoon({ module }: { module: ComingModule }) {
  const { t } = useStrings();
  const theme = useTheme();
  const { icon, tint } = LOOK[module];

  return (
    <Screen title={t.tabs[module]} tint={tint}>
      <RiseIn style={styles.hero}>
        <View style={[styles.circle, { backgroundColor: theme.accent, shadowColor: theme.accent }]}>
          <Icon name={icon} size={44} color={theme.onAccent} />
        </View>
        <ThemedText type="heading">{t.soon.title}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.center}>
          {t.soon.intro}
        </ThemedText>
      </RiseIn>
      {t.soon[module].map((line, i) => (
        <RiseIn key={line} delay={120 + i * 90}>
          <Card style={styles.row}>
            <View style={[styles.dot, { backgroundColor: theme.accent }]} />
            <ThemedText style={styles.line}>{line}</ThemedText>
          </Card>
        </RiseIn>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 10, paddingVertical: 12 },
  circle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 18 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  line: { flex: 1 },
});
