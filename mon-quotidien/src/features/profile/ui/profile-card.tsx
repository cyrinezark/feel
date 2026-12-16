import { StyleSheet, Switch, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CommitField } from '@/components/commit-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { offeredModules } from '../domain';
import { toggleModule, updateProfile, useProfile } from './use-profile';

const readName = (text: string): string | null => (text.length <= 60 ? text.trim() : null);

/** Me: name, the parts that are on, and the first questions again. */
export function ProfileCard() {
  const { t } = useStrings();
  const theme = useTheme();
  const { profile, health, loaded } = useProfile();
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
          <View key={id} style={styles.row}>
            <ThemedText style={styles.name}>{t.onboarding.moduleNames[id]}</ThemedText>
            <Switch
              accessibilityLabel={t.onboarding.moduleNames[id]}
              value={profile.modules[id]}
              onValueChange={() => void toggleModule(id)}
              trackColor={{ true: theme.accent, false: theme.backgroundSelected }}
            />
          </View>
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 44 },
  name: { flex: 1 },
});
