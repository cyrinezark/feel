import { formatDate } from '@/lib/dates';
import { formatCents, type Cents } from '@/lib/money';
import type { LeftToSpend } from './left-to-spend';

/**
 * The big number. Neutral wording when negative: "€12.00 over", never a reproach.
 */
export function leftToSpendHeadline(amount: Cents): string {
  return amount < 0 ? `${formatCents(-amount)} over` : formatCents(amount);
}

/** "About €30.00 a day until 05-01-2027", or null when there is nothing helpful to say. */
export function perDayHint(result: LeftToSpend): string | null {
  if (result.perDay === null || result.nextIncome === null) return null;
  return `About ${formatCents(result.perDay)} a day until ${formatDate(result.nextIncome)}`;
}
