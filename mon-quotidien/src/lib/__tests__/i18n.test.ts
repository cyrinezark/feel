import { isLangChoice, resolveLang, stringsFor } from '../i18n';
import { formatCents } from '../money';

describe('resolveLang', () => {
  it('follows the phone when set to auto', () => {
    expect(resolveLang('auto', 'fr-FR')).toBe('fr');
    expect(resolveLang('auto', 'fr')).toBe('fr');
    expect(resolveLang('auto', 'en-GB')).toBe('en');
    expect(resolveLang('auto', 'de-DE')).toBe('en');
  });

  it('keeps an explicit choice', () => {
    expect(resolveLang('fr', 'en-US')).toBe('fr');
    expect(resolveLang('en', 'fr-FR')).toBe('en');
  });
});

describe('isLangChoice', () => {
  it('accepts only auto, en and fr', () => {
    expect(['auto', 'en', 'fr'].every(isLangChoice)).toBe(true);
    expect(isLangChoice('de')).toBe(false);
    expect(isLangChoice(null)).toBe(false);
  });
});

describe('French', () => {
  const fr = stringsFor('fr');

  it('has its own words', () => {
    expect(fr.tabs.today).toBe("Aujourd'hui");
    expect(fr.budget.leftToSpend).toBe('Reste à dépenser');
    expect(fr.reminder.everyDay('07:30')).toBe('Tous les jours à 07:30');
  });

  it('writes amounts the French way', () => {
    // Intl uses narrow no-break spaces in French; compare without them.
    expect(formatCents(108496, 'fr').replace(/\s/g, ' ')).toBe('1 084,96 €');
    expect(formatCents(108496, 'en')).toBe('€1,084.96');
  });

  it('keeps dates DD-MM-YYYY', () => {
    expect(fr.budget.nextExpected('05-01-2027')).toBe('Prochain versement prévu le 05-01-2027');
  });
});

describe('every text exists in both languages', () => {
  // Calls every text that takes values, so a missing or broken one fails here.
  function walk(value: unknown, path: string, seen: string[]) {
    if (typeof value === 'function') {
      const text: unknown = value('X', 'Y');
      expect(typeof text).toBe('string');
      seen.push(path);
    } else if (typeof value === 'string') {
      expect(value.length).toBeGreaterThan(0);
      seen.push(path);
    } else if (typeof value === 'object' && value !== null) {
      for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`, seen);
    }
  }

  it('has the same keys and no empty text', () => {
    const en: string[] = [];
    const fr: string[] = [];
    walk(stringsFor('en'), '', en);
    walk(stringsFor('fr'), '', fr);
    expect(fr).toEqual(en);
  });
});
