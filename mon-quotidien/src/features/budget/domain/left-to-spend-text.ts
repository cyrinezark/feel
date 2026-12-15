import { formatDate } from '@/lib/dates';
import { stringsFor, type Lang } from '@/lib/i18n';
import { formatCents, type Cents } from '@/lib/money';
import type { LeftToSpend } from './left-to-spend';

/**
 * The big number. Neutral wording when negative: "€12.00 over", never a reproach.
 */
export function leftToSpendHeadline(amount: Cents, lang: Lang = 'en'): string {
  return amount < 0
    ? stringsFor(lang).budget.over(formatCents(-amount, lang))
    : formatCents(amount, lang);
}

/** "About €30.00 a day until 05-01-2027", or null when there is nothing helpful to say. */
export function perDayHint(result: LeftToSpend, lang: Lang = 'en'): string | null {
  if (result.perDay === null || result.nextIncome === null) return null;
  return stringsFor(lang).budget.perDay(
    formatCents(result.perDay, lang),
    formatDate(result.nextIncome),
  );
}
