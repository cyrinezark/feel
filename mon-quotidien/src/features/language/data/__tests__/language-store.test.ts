import { parseLanguage } from '../language-store';

describe('parseLanguage', () => {
  it('follows the phone until a language is chosen', () => {
    expect(parseLanguage(null)).toBe('auto');
  });

  it('reads a saved choice', () => {
    expect(parseLanguage('"fr"')).toBe('fr');
    expect(parseLanguage('"en"')).toBe('en');
  });

  it('falls back to auto for damaged data', () => {
    expect(parseLanguage('"de"')).toBe('auto');
    expect(parseLanguage('not json')).toBe('auto');
  });
});
