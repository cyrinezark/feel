import { DEFAULT_RULES, UNCATEGORIZED_ID } from './categories';
import type { CategoryRule } from './types';

const WORD_CHAR = /[\p{L}\p{N}]/u;

/**
 * True if `keyword` appears in `text` as whole word(s), ignoring case:
 * "aldi" matches neither "Garibaldi" nor "Aldiana", "caf" does not match "café".
 */
export function containsWord(text: string, keyword: string): boolean {
  const haystack = text.toLocaleLowerCase('fr');
  const needle = keyword.trim().toLocaleLowerCase('fr');
  if (needle === '') return false;
  let index = haystack.indexOf(needle);
  while (index >= 0) {
    const before = haystack[index - 1];
    const after = haystack[index + needle.length];
    const startsWord = before === undefined || !WORD_CHAR.test(before);
    const endsWord = after === undefined || !WORD_CHAR.test(after);
    if (startsWord && endsWord) return true;
    index = haystack.indexOf(needle, index + 1);
  }
  return false;
}

/**
 * Picks a transaction's category from its description.
 * Order: the user's rules, then the default rules, then "To sort".
 * An outgoing transfer to a person ("To Daniel…") goes to "Friends & paybacks".
 */
export function categorize(
  description: string,
  userRules: readonly CategoryRule[] = [],
  defaultRules: readonly CategoryRule[] = DEFAULT_RULES,
): string {
  for (const rule of [...userRules, ...defaultRules]) {
    if (containsWord(description, rule.keyword)) return rule.categoryId;
  }
  if (/^to\s/i.test(description.trim())) return 'friends';
  return UNCATEGORIZED_ID;
}
