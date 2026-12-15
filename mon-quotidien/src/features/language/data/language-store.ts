import { isLangChoice, type LangChoice } from '@/lib/i18n';
import { createKvStore } from '@/lib/kv-store';

/** The language chosen in Me. "auto" (the default) follows the phone. */
export function parseLanguage(json: string | null): LangChoice {
  if (json === null) return 'auto';
  try {
    const value: unknown = JSON.parse(json);
    return isLangChoice(value) ? value : 'auto';
  } catch {
    return 'auto';
  }
}

export const languageStore = createKvStore('settings.language.v1', parseLanguage);
