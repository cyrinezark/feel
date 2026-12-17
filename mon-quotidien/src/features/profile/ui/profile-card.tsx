import { StyleSheet, Switch, View } from 'react-native';

import { Button } from '@/components/button';
import { Chips } from '@/components/choice';
import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import {
  DETAILED_PARTS,
  offeredModules,
  TODAY_VIEWS,
  type DetailedPart,
  type ModuleId,
} from '../domain';
import { switchDetailed, toggleModule, updateProfile, useProfile } from './use-profile';

const hasDepth = (id: ModuleId): id is DetailedPart => DETAILED_PARTS.some((d) => d === id);
const DEPTHS = ['light', 'detailed'] as const;

const readName = (text: string): string | null => (text.length <= 60 ? text.trim() : null);

/** Me: name, the parts that are on, and the first questions again. */
export function ProfileCard() {
  const { t } = useStrings();
  const theme = useTheme();
  const { profile, health, loaded, detailed } = useProfile();
  if (!loaded) return null;

  return (
    <>
      <Card>
        <ThemedText type="heading">{t.profileCard.title}</ThemedText>
        <CommitField
          label={t.profileCard.name}
          value={profile.name}
          format={(name) => name}
          parse={readName}
          onCommit={(name) => void updateProfile({ name })}
          placeholder={t.onboarding.namePlaceholder}
        />
        <Button title={t.profileCard.redo} onPress={() => void updateProfile({ done: false })} />
      </Card>
      <Card>
        <ThemedText type="heading">{t.profileCard.modulesTitle}</ThemedText>
        <ThemedText themeColor="textSecondary">{t.profileCard.modulesText}</ThemedText>
        {offeredModules(health).map((id) => (
          <View key={id} style={styles.part}>
            <View style={styles.row}>
              <ThemedText style={styles.name}>{t.onboarding.moduleNames[id]}</ThemedText>
              <Switch
                accessibilityLabel={t.onboarding.moduleNames[id]}
                value={profile.modules[id]}
                onValueChange={() => void toggleModule(id)}
                trackColor={{ true: theme.accent, false: theme.backgroundSelected }}
              />
            </View>
            {hasDepth(id) && profile.modules[id] ? (
              <>
                <Chips
                  options={DEPTHS}
                  labels={t.profileCard.depth}
                  selected={detailed(id) ? 'detailed' : 'light'}
                  onPick={(pick) => {
                    if (pick !== null && (pick === 'detailed') !== detailed(id))
                      void switchDetailed(id);
                  }}
                />
                <ThemedText type="label" themeColor="textSecondary">
                  {t.profileCard.depthHint[id]}
                </ThemedText>
              </>
            ) : null}
          </View>
        ))}
      </Card>
      <Card>
        <ThemedText type="heading">{t.profileCard.todayTitle}</ThemedText>
        <ThemedText themeColor="textSecondary">{t.profileCard.todayText}</ThemedText>
        <Chips
          options={TODAY_VIEWS}
          labels={t.profileCard.todayViews}
          selected={profile.todayView}
          onPick={(view) => {
            if (view !== null) void updateProfile({ todayView: view });
          }}
        />
        <ThemedText type="label" themeColor="textSecondary">
          {t.profileCard.todayViewHint[profile.todayView]}
        </ThemedText>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 44 },
  name: { flex: 1 },
  part: { gap: Spacing.one },
});
