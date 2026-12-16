/**
 * Where a part sits on the round wheel, counted in steps from the middle.
 * The wheel goes all the way round: with 3 parts, the one after the current part is at +1
 * and the one before it at −1, so there is always something on each side.
 * Works with fractions too (while a finger is between two parts).
 */
export function wheelOffset(index: number, current: number, count: number): number {
  'worklet'; // also runs on the animation thread while the finger moves (no effect elsewhere)
  if (count <= 0) return 0;
  const half = count / 2;
  const raw = (((index - current) % count) + count) % count;
  return raw >= half ? raw - count : raw;
}

/** How visible a part is on the wheel: full near the middle, gone at the far side. */
export function wheelOpacity(offset: number, count: number): number {
  'worklet';
  const fadeEnd = Math.min(2.5, count / 2);
  const fadeStart = Math.min(2, Math.max(0, fadeEnd - 0.5));
  const distance = Math.abs(offset);
  if (distance <= fadeStart) return 1;
  if (distance >= fadeEnd) return 0;
  return (fadeEnd - distance) / (fadeEnd - fadeStart);
}
