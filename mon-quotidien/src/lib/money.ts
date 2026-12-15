import type { Lang } from './i18n';

/**
 * Money as whole cents.
 *
 * We never handle euros as decimal numbers: 0.1 + 0.2 is not 0.3 in JavaScript.
 * The whole domain computes in cents; conversion to text happens only on screen.
 */
export type Cents = number;

/**
 * Converts a typed amount to cents. Accepts English style ("12.50", "1,084.96")
 * and French style as found on French bank statements ("12,50", "1 084,96 €").
 */
export function parseEuros(input: string): Cents | null {
  const cleaned = input.replace(/[\s€]/g, '');
  if (cleaned === '') return null;
  // A comma followed by 1–2 digits at the end is a decimal comma ("12,50").
  // Otherwise commas are thousands separators ("1,084.96").
  const normalized = /,\d{1,2}$/.test(cleaned)
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned.replace(/,/g, '');
  if (!/^[-+]?\d+(\.\d{1,2})?$/.test(normalized)) return null;
  return Math.round(Number(normalized) * 100);
}

/** Converts a number of euros (e.g. from a bank API) to cents. */
export function eurosToCents(euros: number): Cents {
  return Math.round(euros * 100);
}

// English with the euro, written "€1,084.96"; French, written "1 084,96 €".
const formatters: Record<Lang, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }),
  fr: new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }),
};

/** Shows cents as euros: "€1,084.96" in English, "1 084,96 €" in French. */
export function formatCents(cents: Cents, lang: Lang = 'en'): string {
  return formatters[lang].format(cents / 100);
}

/** Adds up a list of amounts. */
export function sumCents(values: readonly Cents[]): Cents {
  return values.reduce((total, value) => total + value, 0);
}

/** Cents as plain text for an input field: 108496 → "1084.96" (no symbol, no separators). */
export function centsToInput(cents: Cents): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}
