import { StyleSheet, View } from 'react-native';

import { Chips } from '@/components/choice';
import { ThemedText } from '@/components/themed-text';
import { useStrings } from '@/features/language/ui/use-strings';

import type { DetailedPart } from '../domain';
import { switchDetailed, useProfile } from './use-profile';

const DEPTHS = ['light', 'detailed'] as const;

/**
 * Light or detailed, right where it changes things (spec 033): the same choice as in Me.
 */
export function DepthSwitch({ part }: { part: DetailedPart }) {
  const { t } = useStrings();
  const { detailed, loaded } = useProfile();
  if (!loaded) return null;
  const on = detailed(part);
  return (
    <View style={styles.box}>
      <Chips
        options={DEPTHS}
        labels={t.profileCard.depth}
        selected={on ? 'detailed' : 'light'}
        onPick={(pick) => {
          if (pick !== null && (pick === 'detailed') !== on) void switchDetailed(part);
        }}
      />
      <ThemedText type="label" themeColor="textSecondary">
        {t.profileCard.depthHint[part]}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
});
