import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { leftToSpendHeadline, perDayHint } from '../domain';
import { useLeftToSpend } from './use-budget';

/** The one big number on Today. Tapping it opens the Budget tab. */
export function LeftToSpendCard() {
  const { result, hasAccounts } = useLeftToSpend();
  const { t, lang } = useStrings();
  if (result === null) return null; // still loading: show nothing rather than a wrong number

  if (!hasAccounts) {
    return (
      <Card>
        <ThemedText type="heading">{t.budget.leftToSpend}</ThemedText>
        <ThemedText themeColor="textSecondary">{t.budget.setUpIntro}</ThemedText>
        <Button
          title={t.budget.setUp}
          variant="primary"
          onPress={() => router.navigate('/budget')}
        />
      </Card>
    );
  }

  const headline = leftToSpendHeadline(result.amount, lang);
  const hint = perDayHint(result, lang);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.budget.leftToSpend}: ${headline}. ${hint ?? ''}`}
      accessibilityHint={t.budget.opensBudget}
      onPress={() => router.navigate('/budget')}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card>
        <ThemedText type="label" themeColor="textSecondary">
          {t.budget.leftToSpend}
        </ThemedText>
        <ThemedText type="display" adjustsFontSizeToFit numberOfLines={1}>
          {headline}
        </ThemedText>
        {hint ? <ThemedText themeColor="textSecondary">{hint}</ThemedText> : null}
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.7,
  },
});
