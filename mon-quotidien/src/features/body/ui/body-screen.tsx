import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconName } from '@/components/icon';
import { MeButton } from '@/components/me-button';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { CycleSection } from '@/features/cycle/ui/cycle-section';
import { GymSection } from '@/features/gym/ui/gym-section';
import { useStrings } from '@/features/language/ui/use-strings';
import { useProfile } from '@/features/profile/ui/use-profile';
import { SleepSection } from '@/features/sleep/ui/sleep-section';
import { PartWheel } from '@/features/today/ui/part-wheel';
import { useTabBarInset, useWide } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { mixColors } from '@/lib/colors';

type Section = 'cycle' | 'sleep' | 'gym';

const ICONS: Record<Section, IconName> = { cycle: 'drop', sleep: 'moon', gym: 'dumbbell' };

/** The sections each module adds to Body. */
const SECTIONS: { key: Section; module: 'cycle' | 'sleep' | 'gym'; view: () => ReactNode }[] = [
  { key: 'cycle', module: 'cycle', view: () => <CycleSection /> },
  { key: 'sleep', module: 'sleep', view: () => <SleepSection /> },
  { key: 'gym', module: 'gym', view: () => <GymSection /> },
];

/** Body: cycle, sleep and gym, one section at a time, picked on the curved wheel. */
/** `open` picks the first section shown (from a link such as /body?section=gym). */
export function BodyScreen({ open }: { open?: string }) {
  const { t } = useStrings();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const wide = useWide();
  const barInset = useTabBarInset();
  const still = useReducedMotion();
  const { on } = useProfile();
  const sections = SECTIONS.filter((s) => on(s.module));
  const [current, setCurrent] = useState(() =>
    Math.max(
      0,
      sections.findIndex((s) => s.key === open),
    ),
  );
  // A new link while Body is already open (e.g. from Today's Gym part) moves to that section.
  const [linked, setLinked] = useState(open);
  if (open !== linked) {
    setLinked(open);
    const i = sections.findIndex((s) => s.key === open);
    if (i >= 0) setCurrent(i);
  }
  const [width, setWidth] = useState(0);
  const progress = useSharedValue(0);
  const index = Math.min(current, Math.max(0, sections.length - 1));

  useEffect(() => {
    progress.set(still ? index : withTiming(index, { duration: 450 }));
  }, [index, progress, still]);

  const section = sections[index];

  return (
    <View
      style={[styles.screen, { backgroundColor: mixColors(theme.tint3, theme.background, 0.3) }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.three }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.inner}>
          {wide ? null : <MeButton />}
          <ThemedText type="title" accessibilityRole="header">
            {section ? `${t.body.title} · ${t.body.sections[section.key]}` : t.body.title}
          </ThemedText>
          <View key={section?.key}>{section?.view()}</View>
        </View>
      </ScrollView>
      {sections.length > 1 ? (
        <View style={{ paddingBottom: insets.bottom + (wide ? Spacing.three : barInset) }}>
          <PartWheel
            items={sections.map((s) => ({
              key: s.key,
              label: t.body.sections[s.key],
              icon: ICONS[s.key],
            }))}
            label={t.body.sectionsLabel}
            current={index}
            progress={progress}
            width={width || undefined}
            onPick={setCurrent}
          />
        </View>
      ) : (
        <View style={{ height: insets.bottom + (wide ? 0 : barInset) }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: Spacing.four, paddingBottom: Spacing.five },
  inner: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', gap: Spacing.three },
});
