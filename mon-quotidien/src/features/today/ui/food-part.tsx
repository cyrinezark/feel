import { View } from 'react-native';

import { RiseIn } from '@/components/rise-in';
import { share } from '@/features/food/domain';
import { useFood } from '@/features/food/ui/use-food';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { Legend, Rings, SetUpNote, partStyles } from './part-bits';

/** Food: energy, protein and water rings. Empty until Food is set up. */
export function FoodPart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const f = t.today.food;
  const food = useFood();
  const { totals, goals } = food;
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
