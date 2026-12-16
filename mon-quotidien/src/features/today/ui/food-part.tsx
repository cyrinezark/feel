import { View } from 'react-native';

import { RiseIn } from '@/components/rise-in';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { Legend, Rings, SetUpNote, partStyles } from './part-bits';

/** Food: energy, protein and water rings. Empty until Food is set up. */
export function FoodPart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const f = t.today.food;
  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <Rings
          size={220}
          width={16}
          rings={[
            { r: 96, share: 0, color: theme.accent },
            { r: 74, share: 0, color: theme.tint3 },
            { r: 52, share: 0, color: theme.tint2 },
          ]}
        />
      </RiseIn>
      <RiseIn active={active} delay={80}>
        <Legend
          items={[
            { name: f.energy, color: theme.accent, value: '—' },
            { name: f.protein, color: theme.tint3, value: '—' },
            { name: f.water, color: theme.tint2, value: '—' },
          ]}
        />
      </RiseIn>
      <RiseIn active={active} delay={160}>
        <SetUpNote text={f.setUpText} action={f.action} href="/food" />
      </RiseIn>
    </View>
  );
}
