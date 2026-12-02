import { describe, expect, it } from 'vitest';
import { initialLang, LANGS, MESSAGES } from '../../../dashboard/src/i18n/messages.ts';

/** Every key path of a messages object, functions included, so a missing translation fails. */
function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) => keyPaths(child, prefix ? `${prefix}.${key}` : key));
}

describe('MESSAGES', () => {
  it('Spanish covers every English key (reason/action overrides are optional extras)', () => {
    const spanish = new Set(keyPaths(MESSAGES.es));
    expect(keyPaths(MESSAGES.en).filter((path) => !spanish.has(path))).toEqual([]);
  });

  it('has no empty strings in any language', () => {
    for (const lang of LANGS) {
      const texts = keyPaths(MESSAGES[lang]).map((path) => path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], MESSAGES[lang]));
      expect(texts.filter((text) => text === '')).toEqual([]);
    }
  });

  it('explains every BugAnalyzer category in Spanish', () => {
    const categories = Object.keys(MESSAGES.en.verdicts.category);
    expect(Object.keys(MESSAGES.es.verdicts.reason ?? {}).sort()).toEqual([...categories].sort());
    expect(Object.keys(MESSAGES.es.verdicts.action ?? {}).sort()).toEqual([...categories].sort());
  });

  it('formats counts in both languages', () => {
    expect(MESSAGES.en.verdicts.failedIn(2, 7)).toBe('Failed in 2 of 7 runs.');
    expect(MESSAGES.es.verdicts.failedIn(2, 7)).toBe('Falló en 2 de 7 corridas.');
  });
});

describe('initialLang', () => {
  it('prefers the saved choice', () => {
    expect(initialLang('es', 'en-US')).toBe('es');
    expect(initialLang('en', 'es-AR')).toBe('en');
  });

  it('falls back to the browser language, then English', () => {
    expect(initialLang(null, 'es-AR')).toBe('es');
    expect(initialLang(null, 'fr-FR')).toBe('en');
    expect(initialLang('garbage', undefined)).toBe('en');
  });
});
