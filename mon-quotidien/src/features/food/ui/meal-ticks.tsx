import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { MEALS, type Meal } from '../domain';
import { tickMeal } from './use-food';

/** Light mode (spec 033): one tap per meal eaten today. Used on Food and on Today. */
export function MealTicks({ meals, color }: { meals: readonly Meal[]; color?: string }) {
  const { t } = useStrings();
  const theme = useTheme();
  const ink = color ?? theme.text;
  return (
    <View style={styles.meals}>
      {MEALS.map((meal) => {
        const on = meals.includes(meal);
        return (
          <PressScale
            key={meal}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            onPress={() => void tickMeal(meal)}
            style={[
              styles.meal,
              on
                ? { backgroundColor: theme.accent, borderColor: theme.accent }
                : { borderColor: color ?? theme.border },
            ]}
          >
            {on ? <Icon name="check" size={18} color={theme.onAccent} /> : null}
            <ThemedText style={[styles.strong, { color: on ? theme.onAccent : ink }]}>
              {t.food.meals[meal]}
            </ThemedText>
          </PressScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strong: { fontWeight: 600 },
  meals: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, width: '100%' },
  meal: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: 52,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
