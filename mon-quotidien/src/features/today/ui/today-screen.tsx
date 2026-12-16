import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { MeButton } from '@/components/me-button';
import { Spacing } from '@/constants/theme';
import { useTabBarInset, useWide } from '@/hooks/use-layout';
import { useStrings } from '@/features/language/ui/use-strings';
import { useTheme } from '@/hooks/use-theme';

import { useProfile } from '@/features/profile/ui/use-profile';

import { visibleParts, type TodayPart } from '../domain';
import { Backdrop } from './backdrop';
import { CyclePart } from './cycle-part';
import { FoodPart } from './food-part';
import { GymPart } from './gym-part';
import { HelloPart } from './hello-part';
import { HomePart } from './home-part';
import { MoneyPart } from './money-part';
import { MoodPart } from './mood-part';
import { OverviewPart } from './overview-part';
import { PartWheel } from './part-wheel';
import { PART_LOOK } from './parts';
import { useMood, useNow, useWake } from './use-today';

/**
 * Today: one part per screen, swiped sideways (or picked on the wheel), with the curved wheel
 * above the tab bar and the whole screen in the part's colour (spec 031). Same on a computer,
 * where the sidebar replaces the tab bar.
 */
export function TodayScreen() {
  const { t } = useStrings();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const wide = useWide();
  const tabBarInset = useTabBarInset();
  const still = useReducedMotion();
  const now = useNow();
  const mood = useMood();
  const { wake, start, loaded } = useWake();
  const { profile, on } = useProfile();
  const parts = visibleParts(on);
  const partsKey = parts.join(',');
  const index = (part: TodayPart) => Math.max(0, parts.indexOf(part));

  // The pager's own width (narrower than the window next to the computer sidebar).
  const [width, setWidth] = useState(window.width);
  const pager = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(index(start));
  const [current, setCurrent] = useState(index(start));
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
    const first = Math.max(0, parts.indexOf(start));
    requestAnimationFrame(() => goTo(first, false));
    // Only once, when the wake time is first read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goTo, loaded, start]);

  // Parts turned on or off: go back to the first part rather than land between two.
  const shownKey = useRef(partsKey);
  useEffect(() => {
    if (shownKey.current === partsKey) return;
    shownKey.current = partsKey;
    goTo(0, false);
  }, [goTo, partsKey]);

  // Keep the same part in view when the window is resized.
  useEffect(() => {
    pager.current?.scrollTo({ x: current * width, animated: false });
    // Only on a new width.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width]);

  const onScroll = useAnimatedScrollHandler((event) => {
    if (width > 0) progress.set(event.contentOffset.x / width);
  });
  useAnimatedReaction(
    () => Math.round(progress.value),
    (index, before) => {
      if (index !== before) scheduleOnRN(setCurrent, index);
    },
  );

  const open = (part: TodayPart) => goTo(index(part), true);
  const room = Math.min(width, 560) - Spacing.four * 2;

  const partFor = (part: TodayPart, active: boolean): ReactNode => {
    switch (part) {
      case 'overview':
        return (
          <OverviewPart
            wake={wake}
            mood={mood}
            name={profile.name}
            parts={parts}
            active={active}
            width={room}
            onOpen={open}
          />
        );
      case 'hello':
        return (
          <HelloPart
            now={now}
            wake={wake}
            usualWake={profile.wake}
            name={profile.name}
            active={active}
          />
        );
      case 'mood':
        return <MoodPart active={active} showMood={on('mind')} showMeds={on('meds')} />;
      case 'food':
        return <FoodPart active={active} />;
      case 'cycle':
        return <CyclePart active={active} />;
      case 'gym':
        return <GymPart active={active} />;
      case 'money':
        return <MoneyPart active={active} />;
      case 'home':
        return <HomePart active={active} />;
    }
  };

  return (
    <View
      style={[styles.screen, { backgroundColor: theme.background }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <Backdrop key={partsKey} progress={progress} parts={parts} width={width} />

      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        {wide ? null : <MeButton />}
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
        {parts.map((part, i) => (
          <ScrollView
            key={part}
            style={{ width }}
            contentContainerStyle={styles.page}
            showsVerticalScrollIndicator={false}
            accessibilityElementsHidden={i !== current}
            importantForAccessibility={i === current ? 'auto' : 'no-hide-descendants'}
          >
            <Page index={i} progress={progress}>
              {partFor(part, i === current)}
            </Page>
          </ScrollView>
        ))}
      </Animated.ScrollView>

      <View style={{ paddingBottom: insets.bottom + (wide ? Spacing.three : tabBarInset) }}>
        <PartWheel
          key={partsKey}
          items={parts.map((part) => ({
            key: part,
            label: t.today.parts[part],
            icon: PART_LOOK[part].icon,
          }))}
          label={t.today.partsLabel}
          current={current}
          progress={progress}
          width={width}
          onPick={(i) => goTo(i, true)}
        />
      </View>
    </View>
  );
}

/** A part shrinks and fades a little as it slides away, like in the prototype. */
function Page({
  index,
  progress,
  children,
}: {
  index: number;
  progress: SharedValue<number>;
  children: ReactNode;
}) {
  const look = useAnimatedStyle(() => {
    const away = Math.min(1, Math.abs(progress.value - index));
    return {
      opacity: interpolate(away, [0, 1], [1, 0.2]),
      transform: [{ scale: interpolate(away, [0, 1], [1, 0.88]) }],
    };
  });
  return <Animated.View style={[styles.inner, look]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: Spacing.three, flexDirection: 'row', minHeight: 44 },
  pager: { flex: 1 },
  page: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  inner: { width: '100%', maxWidth: 560, alignItems: 'center' },
});
