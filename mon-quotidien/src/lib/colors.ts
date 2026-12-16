/** A colour as #RRGGBB. */
export type HexColor = string;

const HEX = /^#([0-9a-f]{6})$/i;

function channels(color: HexColor): [number, number, number] {
  const digits = HEX.exec(color)?.[1];
  if (digits === undefined) throw new Error(`Not a #RRGGBB colour: ${color}`);
  const n = parseInt(digits, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();

/** Mixes `share` (0–1) of `color` into `base`, like CSS color-mix in sRGB. */
export function mixColors(color: HexColor, base: HexColor, share: number): HexColor {
  const a = channels(color);
  const b = channels(base);
  const mix = (from: number, to: number) => hex2(from * share + to * (1 - share));
  return `#${mix(a[0], b[0])}${mix(a[1], b[1])}${mix(a[2], b[2])}`;
}

/** The same colour with an alpha channel, as #RRGGBBAA. */
export function withAlpha(color: HexColor, alpha: number): string {
  channels(color);
  return `${color.toUpperCase()}${hex2(Math.max(0, Math.min(1, alpha)) * 255)}`;
}
