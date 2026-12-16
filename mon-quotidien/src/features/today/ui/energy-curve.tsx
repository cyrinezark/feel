import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

import { energyCurve } from '../domain';

const W = 320;
const H = 130;
const PAD = 12;

/** The day's energy as a soft hill, with the sun where "now" is. Purely visual. */
export function EnergyCurve({ share }: { share: number }) {
  const theme = useTheme();
  const points = useMemo(
    () =>
      energyCurve(48).map(
        ([x, y]) => [PAD + x * (W - 2 * PAD), H - PAD - y * (H - 2 * PAD)] as const,
      ),
    [],
  );
  const line = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const area = `${line} L ${W - PAD} ${H} L ${PAD} ${H} Z`;
  const sunIndex = Math.round(share * (points.length - 1));
  const sun = points[sunIndex] ?? points[0];

  return (
    <View
      style={styles.box}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <LinearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.accent} stopOpacity={0.35} />
            <Stop offset="1" stopColor={theme.accent} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={area} fill="url(#hill)" />
        <Path d={line} fill="none" stroke={theme.accent} strokeWidth={3} strokeLinecap="round" />
        {sun ? (
          <>
            <Circle cx={sun[0]} cy={sun[1]} r={14} fill={theme.accent} opacity={0.25} />
            <Circle cx={sun[0]} cy={sun[1]} r={8} fill={theme.accent} />
          </>
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', maxWidth: W },
});
