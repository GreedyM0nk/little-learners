import { describe, expect, it, beforeEach } from 'vitest';
import { languageRegistry } from './registry';
import { englishLanguagePack } from './packs/en';
import type { LanguagePack } from './types';

describe('LanguageRegistry & Multi-Script Support', () => {
  beforeEach(() => {
    languageRegistry.clear();
    languageRegistry.register(englishLanguagePack, { isDefault: true });
  });

  it('includes all 26 English letters A–Z with unique IDs, image paths, phonics, and quiz config', () => {
    const en = languageRegistry.get('en');
    expect(en.alphabet.letters).toHaveLength(26);
    expect(en.alphabet.letters[0].displayPrimary).toBe('A');
    expect(en.alphabet.letters[25].displayPrimary).toBe('Z');
    const ids = new Set(en.alphabet.letters.map((l) => l.id));
    expect(ids.size).toBe(26);

    for (const entry of en.alphabet.letters) {
      expect(entry.imagePath).toMatch(/^\/assets\/alphabet\/en\/[a-z]\.svg$/);
      expect(entry.imageAlt.length).toBeGreaterThan(3);
      expect(entry.phonicLabel).toBeTruthy();
      expect(entry.audio.letter.speechText).toBeTruthy();
      expect(entry.audio.word.speechText).toBeTruthy();
      expect(entry.audio.phonic.speechText).toBeTruthy();
    }

    expect(en.alphabet.quiz?.promptTemplate).toContain('{{letter}}');
    expect(en.alphabet.quiz?.successPhrases.length).toBeGreaterThan(0);
    expect(en.alphabet.quiz?.retryPhrases.length).toBeGreaterThan(0);
    expect(en.calculator.countingSymbols.map((s) => s.id)).toContain('apple');
    expect(en.calculator.countingSymbols.map((s) => s.id)).toContain('ball');
    expect(en.calculator.countingSymbols.map((s) => s.id)).toContain('duck');
  });

  it('supports registering an RTL, non-cased script of different length', () => {
    const rtlMock: LanguagePack = {
      ...englishLanguagePack,
      code: 'ar-sample',
      locale: 'ar-SA',
      nativeName: 'العربية (Sample)',
      script: {
        direction: 'rtl',
        hasCase: false,
        scriptName: 'Arabic',
        gridColumns: { base: 3, sm: 4, md: 4, lg: 5 },
      },
      alphabet: {
        letters: [
          {
            ...englishLanguagePack.alphabet.letters[0],
            id: 'alif',
            displayPrimary: 'ا',
            displaySecondary: undefined,
            word: 'أسد',
            phonicLabel: 'a',
          },
          {
            ...englishLanguagePack.alphabet.letters[1],
            id: 'ba',
            displayPrimary: 'ب',
            displaySecondary: undefined,
            word: 'بطة',
            phonicLabel: 'b',
          },
        ],
      },
    };

    languageRegistry.register(rtlMock);
    const loaded = languageRegistry.get('ar-sample');
    expect(loaded.script.direction).toBe('rtl');
    expect(loaded.script.hasCase).toBe(false);
    expect(loaded.alphabet.letters).toHaveLength(2);
  });

  it('falls back to default language when code is unknown', () => {
    expect(languageRegistry.get('xx').code).toBe('en');
  });
});
