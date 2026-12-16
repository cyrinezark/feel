import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PressScale } from '@/components/press-scale';

import { ThemedText } from '@/components/themed-text';
import { LeftToSpendCard } from '@/features/budget/ui/left-to-spend-card';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

/** Money: what is left to spend, and the way to the full Money screen. */
export function MoneyPart() {
  const { t } = useStrings();
  const theme = useTheme();
  return (
    <View style={styles.part}>
      <View style={styles.card}>
        <LeftToSpendCard />
      </View>
      <PressScale
        accessibilityRole="link"
        onPress={() => router.navigate('/budget')}
        style={[styles.link, { backgroundColor: withAlpha(theme.backgroundElement, 0.6) }]}
      >
        <ThemedText type="label">{`${t.today.openMoney} ›`}</ThemedText>
      </PressScale>
    </View>
  );
}

const styles = StyleSheet.create({
  part: { alignItems: 'center', gap: 20, width: '100%' },
  card: { width: '100%' },
  link: { minHeight: 44, paddingHorizontal: 20, borderRadius: 22, justifyContent: 'center' },
});
