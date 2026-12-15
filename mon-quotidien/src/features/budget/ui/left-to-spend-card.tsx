import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { leftToSpendHeadline, perDayHint } from '../domain';
import { useLeftToSpend } from './use-budget';

/** The one big number on Today. Tapping it opens the Budget tab. */
export function LeftToSpendCard() {
  const { result, hasAccounts } = useLeftToSpend();
  if (result === null) return null; // still loading: show nothing rather than a wrong number

  if (!hasAccounts) {
    return (
      <Card>
        <ThemedText type="heading">Left to spend</ThemedText>
        <ThemedText themeColor="textSecondary">
          Add your accounts and fixed costs once, and this shows what is left until the next CAF
          payment.
        </ThemedText>
        <Button
          title="Set up budget"
          variant="primary"
          onPress={() => router.navigate('/budget')}
        />
      </Card>
    );
  }

  const headline = leftToSpendHeadline(result.amount);
  const hint = perDayHint(result);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Left to spend: ${headline}. ${hint ?? ''}`}
      accessibilityHint="Opens your budget"
      onPress={() => router.navigate('/budget')}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card>
        <ThemedText type="label" themeColor="textSecondary">
          Left to spend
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
