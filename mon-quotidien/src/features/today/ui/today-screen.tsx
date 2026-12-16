import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

import { TODAY_PARTS, type TodayPart } from '../domain';
import { Backdrop } from './backdrop';
import { HelloPart } from './hello-part';
import { MoneyPart } from './money-part';
import { OverviewPart } from './overview-part';
import { PartWheel } from './part-wheel';
import { useNow, useWake } from './use-today';

/**
 * Today: one part per screen, swiped sideways, with the curved wheel above the tab bar
 * and the whole screen in the part's colour (spec 031).
 */
export function TodayScreen() {
  const { t } = useStrings();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const now = useNow();
  const { wake, start, loaded } = useWake();

  const pager = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(TODAY_PARTS.indexOf(start));
  const [current, setCurrent] = useState(TODAY_PARTS.indexOf(start));
  const opened = useRef(false);

  const goTo = useCallback(
    (index: number, animated: boolean) => {
      pager.current?.scrollTo({ x: index * width, animated: animated && !still });
      if (!animated || still) progress.set(index);
      setCurrent(index);
    },
    [pager, progress, still, width],
  );

  // Open on Hello until "I'm up" today, then on the overview (once, when the wake time is read).
  useEffect(() => {
    if (!loaded || opened.current) return;
    opened.current = true;
    const index = TODAY_PARTS.indexOf(start);
    requestAnimationFrame(() => goTo(index, false));
  }, [goTo, loaded, start]);

  const onScroll = useAnimatedScrollHandler((event) => {
    if (width > 0) progress.set(event.contentOffset.x / width);
  });
  useAnimatedReaction(
    () => Math.round(progress.value),
    (index, before) => {
      if (index !== before) scheduleOnRN(setCurrent, index);
    },
  );

  const open = (part: TodayPart) => goTo(TODAY_PARTS.indexOf(part), true);
  const labels = t.today.parts;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Backdrop progress={progress} />

      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.today.openSettings}
          onPress={() => router.push('/settings')}
          hitSlop={8}
          style={({ pressed }) => [
            styles.avatar,
            { backgroundColor: withAlpha(theme.backgroundElement, 0.7) },
            pressed && styles.pressed,
          ]}
        >
          <Icon name="user" size={22} color={theme.text} />
        </Pressable>
      </View>

      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.pager}
      >
        {TODAY_PARTS.map((part, i) => (
          <ScrollView
            key={part}
            style={{ width }}
            contentContainerStyle={styles.page}
            showsVerticalScrollIndicator={false}
            accessibilityElementsHidden={i !== current}
            importantForAccessibility={i === current ? 'auto' : 'no-hide-descendants'}
          >
            <View style={styles.inner}>
              {part === 'overview' ? <OverviewPart wake={wake} onOpen={open} /> : null}
              {part === 'hello' ? <HelloPart now={now} wake={wake} /> : null}
              {part === 'money' ? <MoneyPart /> : null}
            </View>
          </ScrollView>
        ))}
      </Animated.ScrollView>

      <View style={{ paddingBottom: insets.bottom + BottomTabInset }}>
        <PartWheel
          parts={TODAY_PARTS}
          labels={labels}
          label={t.today.partsLabel}
          current={current}
          progress={progress}
          onPick={(i) => goTo(i, true)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: Spacing.three, flexDirection: 'row' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  pager: { flex: 1 },
  page: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  inner: { width: '100%', maxWidth: MaxContentWidth, alignItems: 'center' },
});
