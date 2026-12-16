import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { RiseIn } from '@/components/rise-in';
import { ThemedText } from '@/components/themed-text';
import { PressScale } from '@/components/press-scale';
import { choreDone, useHome } from '@/features/home/ui/use-home';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { NotSetUp, SetUpNote, partStyles } from './part-bits';

/** Home: today's chore and its big tick. Empty until chores are added. */
export function HomePart({ active }: { active: boolean }) {
  const { t } = useStrings();
  const theme = useTheme();
  const h = t.today.home;
  const home = useHome();
  const first = home.due[0];
  if (home.home.chores.length > 0) {
    return (
      <View style={partStyles.part}>
        <RiseIn active={active}>
          <ThemedText themeColor="textSecondary">
            {t.homeChores.subtitle(home.due.length)}
          </ThemedText>
        </RiseIn>
        <RiseIn active={active} delay={80}>
          <ThemedText style={styles.name} numberOfLines={2}>
            {first ? first.name : t.homeChores.allDone}
          </ThemedText>
        </RiseIn>
        <RiseIn active={active} delay={160}>
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={
              first ? `${t.homeChores.done}: ${first.name}` : t.homeChores.allDone
            }
            disabled={!first}
            onPress={() => first && void choreDone(first.id)}
            style={[
              styles.tick,
              styles.solid,
              { borderColor: theme.accent, backgroundColor: first ? 'transparent' : theme.accent },
            ]}
          >
            <Icon
              name={first ? first.icon : 'check'}
              size={44}
              color={first ? theme.accent : theme.onAccent}
            />
          </PressScale>
        </RiseIn>
        <RiseIn active={active} delay={240}>
          <ThemedText themeColor="textSecondary">{`${t.homeChores.thisWeek}: ${home.weekDone} ${t.homeChores.choresDone}`}</ThemedText>
        </RiseIn>
      </View>
    );
  }
  return (
    <View style={partStyles.part}>
      <RiseIn active={active}>
        <NotSetUp text={t.today.notSetUp} />
      </RiseIn>
      <RiseIn active={active} delay={80}>
        <ThemedText style={styles.name}>{h.title}</ThemedText>
      </RiseIn>
      <RiseIn active={active} delay={160}>
        <View
          style={[styles.tick, { borderColor: withAlpha(theme.accent, 0.45) }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Icon name="check" size={44} color={withAlpha(theme.accent, 0.45)} />
        </View>
      </RiseIn>
      <RiseIn active={active} delay={240}>
        <SetUpNote text={h.setUpText} action={h.action} href="/home" />
      </RiseIn>
    </View>
  );
}

const styles = StyleSheet.create({
  solid: { borderStyle: 'solid' },
  name: { fontSize: 36, lineHeight: 42, fontWeight: 700, letterSpacing: -1, textAlign: 'center' },
  tick: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
