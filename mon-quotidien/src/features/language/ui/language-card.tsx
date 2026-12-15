import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { LangChoice } from '@/lib/i18n';
import { setLanguage, useStrings } from './use-strings';

const CHOICES: readonly LangChoice[] = ['auto', 'en', 'fr'];

/** Me tab: English, French, or like the phone. */
export function LanguageCard() {
  const { t, choice } = useStrings();
  return (
    <Card>
      <ThemedText type="heading">{t.language.title}</ThemedText>
      <View style={styles.row}>
        {CHOICES.map((c) => (
          <Button
            key={c}
            title={t.language[c]}
            variant={choice === c ? 'primary' : 'plain'}
            accessibilityState={{ selected: choice === c }}
            onPress={() => setLanguage(c)}
          />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
