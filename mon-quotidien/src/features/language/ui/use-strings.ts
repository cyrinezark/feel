import { useEffect, useSyncExternalStore } from 'react';

import { resolveLang, stringsFor, type Lang, type LangChoice } from '@/lib/i18n';
import { languageStore } from '../data/language-store';

/** The phone's preferred language, e.g. "fr-FR". */
export function deviceLocale(): string {
  return Intl.DateTimeFormat().resolvedOptions().locale ?? 'en';
}

/** The words of the app in the chosen language, updated live when it changes. */
export function useStrings() {
  useEffect(() => {
    languageStore.load().catch(() => console.warn('Language could not be loaded.'));
  }, []);
  const { value: choice } = useSyncExternalStore(
    languageStore.subscribe,
    languageStore.getSnapshot,
    languageStore.getSnapshot,
  );
  const lang: Lang = resolveLang(choice, deviceLocale());
  return { t: stringsFor(lang), lang, choice };
}

/** Current language outside React (e.g. when scheduling a notification). */
export function currentLang(): Lang {
  return resolveLang(languageStore.getSnapshot().value, deviceLocale());
}

export function setLanguage(choice: LangChoice) {
  languageStore.update(() => choice).catch(() => console.warn('Language could not be saved.'));
}
