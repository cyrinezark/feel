import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { Icon, type IconName } from '@/components/icon';
import { PressScale } from '@/components/press-scale';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { withAlpha } from '@/lib/colors';

/** The soft pill at the bottom of a part that opens its full screen: "Open Money ›". */
export function PartLink({ label, href, icon }: { label: string; href: Href; icon?: IconName }) {
  const theme = useTheme();
  return (
    <PressScale
      accessibilityRole="link"
      onPress={() => router.navigate(href)}
      style={[styles.link, { backgroundColor: withAlpha(theme.backgroundElement, 0.6) }]}
    >
      {icon ? <Icon name={icon} size={16} color={theme.accent} /> : null}
      <ThemedText type="label" style={styles.linkText}>
        {`${label} ›`}
      </ThemedText>
    </PressScale>
  );
}

/**
 * Shown in a part whose data is missing: the part still looks like itself (empty), and
 * this says, gently, what to set up and where.
 */
export function SetUpNote({ text, action, href }: { text: string; action: string; href: Href }) {
  const theme = useTheme();
  return (
    <View style={styles.note}>
      <ThemedText themeColor="textSecondary" style={styles.center}>
        {text}
      </ThemedText>
      <PressScale
        accessibilityRole="link"
        onPress={() => router.navigate(href)}
        style={[styles.action, { backgroundColor: theme.accent, shadowColor: theme.accent }]}
      >
        <ThemedText type="label" themeColor="onAccent" style={styles.actionText}>
          {`${action} ›`}
        </ThemedText>
      </PressScale>
    </View>
  );
}

/** A small "Not set up yet" tag. */
export function NotSetUp({ text }: { text: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.tag, { borderColor: theme.border }]}>
      <ThemedText type="label" themeColor="textSecondary">
        {text}
      </ThemedText>
    </View>
  );
}

export interface RingSpec {
  r: number;
  /** 0 to 1. */
  share: number;
  color: string;
}

/** Rings around one centre (the prototype's food, gym and overview circles). */
export function Rings({
  size,
  width,
  rings,
  children,
}: {
  size: number;
  width: number;
  rings: RingSpec[];
  children?: ReactNode;
}) {
  const theme = useTheme();
  const c = size / 2;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={styles.turn}>
        {rings.map(({ r, share, color }) => {
          const length = 2 * Math.PI * r;
          const shown = Math.max(0, Math.min(1, share));
          return (
            <G key={r}>
              <Circle cx={c} cy={c} r={r} fill="none" stroke={theme.track} strokeWidth={width} />
              {shown > 0 ? (
                <Circle
                  cx={c}
                  cy={c}
                  r={r}
                  fill="none"
                  stroke={color}
                  strokeWidth={width}
                  strokeLinecap="round"
                  strokeDasharray={`${length} ${length}`}
                  strokeDashoffset={length * (1 - shown)}
                />
              ) : null}
            </G>
          );
        })}
      </Svg>
      {children ? <View style={[StyleSheet.absoluteFill, styles.middle]}>{children}</View> : null}
    </View>
  );
}

/** Coloured dot and name, for legends under a ring. */
export function Legend({ items }: { items: { name: string; color: string; value?: string }[] }) {
  return (
    <View style={styles.legend}>
      {items.map((item) => (
        <View key={item.name} style={styles.legendItem}>
          <View style={styles.legendName}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <ThemedText type="label" themeColor="textSecondary">
              {item.name}
            </ThemedText>
          </View>
          {item.value !== undefined ? (
            <ThemedText style={styles.legendValue}>{item.value}</ThemedText>
          ) : null}
        </View>
      ))}
    </View>
  );
}

export const partStyles = StyleSheet.create({
  part: { alignItems: 'center', gap: 18, width: '100%' },
  center: { textAlign: 'center' },
  big: { fontSize: 28, lineHeight: 34, fontWeight: 700, textAlign: 'center' },
  wide: { width: '100%', maxWidth: 360 },
  pill: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  link: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linkText: { fontWeight: 600 },
  note: { alignItems: 'center', gap: 12, maxWidth: 320 },
  action: {
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 24,
    justifyContent: 'center',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  actionText: { fontSize: 16, fontWeight: 700 },
  tag: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  turn: { transform: [{ rotate: '-90deg' }] },
  middle: { alignItems: 'center', justifyContent: 'center' },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    columnGap: 18,
  },
  legendItem: { alignItems: 'center', gap: 2 },
  legendName: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  legendValue: { fontSize: 16, fontWeight: 700, fontVariant: ['tabular-nums'] },
});
