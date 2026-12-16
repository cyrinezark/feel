import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

import { phaseDays, PHASES, type Phase } from '../domain';

/** Colour of each phase on the wheel and in legends. */
export function usePhaseColors(): Record<Phase, string> {
  const theme = useTheme();
  return {
    period: theme.period,
    follicular: theme.tint2,
    ovulation: theme.tint4,
    luteal: theme.tint3,
  };
}

/**
 * The cycle as a ring of phases, with a marker on today. Faded and without a marker when
 * there is no day yet.
 */
export function CycleWheel({
  size,
  length,
  day,
  children,
}: {
  size: number;
  length: number;
  day: number | null;
  children?: ReactNode;
}) {
  const theme = useTheme();
  const colors = usePhaseColors();
  const c = size / 2;
  const r = size * 0.4;
  const stroke = size * 0.08;
  const around = 2 * Math.PI * r;
  const days = phaseDays(length);
  const marker =
    day === null ? null : (((Math.min(day, length) - 0.5) / length) * 360 * Math.PI) / 180;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={day === null ? styles.faded : undefined}>
        <G rotation={-90} origin={`${c}, ${c}`}>
          {PHASES.map((phase) => {
            const [from, to] = days[phase];
            if (to < from) return null;
            const segment = ((to - from + 1) / length) * around - 5;
            return (
              <Circle
                key={phase}
                cx={c}
                cy={c}
                r={r}
                fill="none"
                stroke={colors[phase]}
                strokeWidth={stroke}
                strokeDasharray={`${Math.max(1, segment)} ${around}`}
                rotation={((from - 1) / length) * 360 + 0.9}
                origin={`${c}, ${c}`}
              />
            );
          })}
        </G>
        {marker === null ? null : (
          <Circle
            cx={c + r * Math.sin(marker)}
            cy={c - r * Math.cos(marker)}
            r={stroke * 0.75}
            fill={theme.background}
            stroke={theme.text}
            strokeWidth={3}
          />
        )}
      </Svg>
      {children ? <View style={[StyleSheet.absoluteFill, styles.middle]}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  faded: { opacity: 0.35 },
  middle: { alignItems: 'center', justifyContent: 'center' },
});
