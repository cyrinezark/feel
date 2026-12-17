import { View } from 'react-native';

import { PressScale } from '@/components/press-scale';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { share } from '@/features/food/domain';
import { MealTicks } from '@/features/food/ui/meal-ticks';
import { drink, useFood } from '@/features/food/ui/use-food';
import { useProfile } from '@/features/profile/ui/use-profile';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { Legend, Rings, SetUpNote, partStyles } from './part-bits';

/**
 * Food: light (spec 033) = meals eaten today, one tap each, and a glass of water;
 * detailed = energy, protein and water rings, empty until Food is set up.
 */
export function FoodPart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const f = t.today.food;
  const food = useFood();
  const { detailed } = useProfile();
  const { totals, goals } = food;
  if (!detailed('food'))
    return (
      <View style={partStyles.part}>
        <RiseIn active={active}>
          <Rings
            size={180}
            width={16}
            rings={[
              { r: 78, share: Math.min(1, food.meals.length / 3), color: theme.accent },
              { r: 56, share: share(totals.water, goals.water), color: theme.tint2 },
            ]}
          />
        </RiseIn>
        <RiseIn active={active} delay={80} style={partStyles.wide}>
          <MealTicks meals={food.meals} />
        </RiseIn>
        <RiseIn active={active} delay={160}>
          <Legend
            items={[
              {
                name: f.water,
                color: theme.tint2,
                value: t.food.glasses(totals.water, goals.water),
              },
            ]}
          />
        </RiseIn>
        <RiseIn active={active} delay={200}>
          <PressScale
            accessibilityRole="button"
            onPress={() => void drink(1)}
            style={[partStyles.pill, { backgroundColor: theme.accent }]}
          >
            <ThemedText style={{ color: theme.onAccent, fontWeight: 600 }}>
              {t.food.addGlass}
            </ThemedText>
          </PressScale>
        </RiseIn>
      </View>
    );
  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <Rings
          size={220}
          width={16}
          rings={[
            { r: 96, share: share(totals.kcal, goals.kcal), color: theme.accent },
            { r: 74, share: share(totals.protein, goals.protein), color: theme.tint3 },
            { r: 52, share: share(totals.water, goals.water), color: theme.tint2 },
          ]}
        />
      </RiseIn>
      <RiseIn active={active} delay={80}>
        <Legend
          items={[
            {
              name: f.energy,
              color: theme.accent,
              value: food.started ? t.food.kcal(totals.kcal) : '—',
            },
            {
              name: f.protein,
              color: theme.tint3,
              value: food.started ? t.food.grams(totals.protein) : '—',
            },
            {
              name: f.water,
              color: theme.tint2,
              value: food.started ? t.food.glasses(totals.water, goals.water) : '—',
            },
          ]}
        />
      </RiseIn>
      <RiseIn active={active} delay={160}>
        {food.started ? null : <SetUpNote text={f.setUpText} action={f.action} href="/food" />}
      </RiseIn>
    </View>
  );
}
