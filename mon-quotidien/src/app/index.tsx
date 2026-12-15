import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { formatDate, todayIso } from '@/lib/dates';

/** Today: the home screen. Features are added here spec by spec (see docs/ROADMAP.md). */
export default function TodayScreen() {
  const today = formatDate(todayIso());

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" accessibilityRole="header">
          Today
        </ThemedText>
        <ThemedText type="heading" themeColor="textSecondary" accessibilityLabel={`Date: ${today}`}>
          {today}
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText>Nothing here yet.</ThemedText>
          <ThemedText themeColor="textSecondary">
            Budget, groceries, to-do, meals and medication will appear here, one at a time.
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.three,
  },
  card: {
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Spacing.four,
  },
});
