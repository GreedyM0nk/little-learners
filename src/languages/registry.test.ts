import { describe, expect, it, beforeEach } from 'vitest';
import { languageRegistry } from './registry';
import { englishLanguagePack } from './packs/en';
import { bengaliTemplatePack } from './packs/templates/bn.template';
import { hindiTemplatePack } from './packs/templates/hi.template';
import { formatNumberForLanguage } from './formatters';
import type { LanguagePack } from './types';

describe('LanguageRegistry & Multi-Script Support', () => {
  beforeEach(() => {
    languageRegistry.clear();
    languageRegistry.register(englishLanguagePack, { isDefault: true });
  });

  it('includes complete English Alphabet, Colors (10), Shapes (8), and Numbers (0–20) data', () => {
    const en = languageRegistry.get('en');
    expect(en.alphabet.letters).toHaveLength(26);
    expect(en.alphabet.letters[0].displayPrimary).toBe('A');
    expect(en.alphabet.letters[25].displayPrimary).toBe('Z');
    expect(new Set(en.alphabet.letters.map((l) => l.id)).size).toBe(26);

    for (const entry of en.alphabet.letters) {
      expect(entry.imagePath).toMatch(/^\/assets\/alphabet\/en\/[a-z]\.svg$/);
      expect(entry.imageAlt.length).toBeGreaterThan(3);
      expect(entry.phonicLabel).toBeTruthy();
      expect(entry.audio.letter.speechText).toBeTruthy();
      expect(entry.audio.word.speechText).toBeTruthy();
      expect(entry.audio.phonic.speechText).toBeTruthy();
    }

    expect(en.colors.items).toHaveLength(10);
    expect(new Set(en.colors.items.map((c) => c.id)).size).toBe(10);
    for (const c of en.colors.items) {
      expect(c.objects.length).toBeGreaterThanOrEqual(2);
      expect(c.audio.speechText).toBeTruthy();
    }

    expect(en.shapes.items).toHaveLength(8);
    expect(new Set(en.shapes.items.map((s) => s.id)).size).toBe(8);
    for (const s of en.shapes.items) {
      expect(s.objects.length).toBeGreaterThanOrEqual(2);
      expect(s.audio.speechText).toBeTruthy();
    }

    expect(en.numbers.items).toHaveLength(21);
    expect(en.numbers.items[0].value).toBe(0);
    expect(en.numbers.items[20].value).toBe(20);

    expect(en.animals.categories).toHaveLength(3);
    expect(en.animals.items).toHaveLength(12);
    expect(new Set(en.animals.items.map((a) => a.id)).size).toBe(12);
    for (const animal of en.animals.items) {
      expect(animal.imagePath).toMatch(/^\/assets\/animals\/[a-z]+\.svg$/);
      expect(animal.audio.speechText).toBeTruthy();
      expect(animal.secondaryAudio?.file).toMatch(/^\/assets\/audio\/animals\/[a-z]+\.wav$/);
      expect(animal.secondaryAudio?.speechText).toBeTruthy();
      expect(animal.description?.length).toBeGreaterThan(5);
    }

    for (const pack of [en.fruits, en.vegetables, en.vehicles, en.objects]) {
      expect(pack.items).toHaveLength(8);
      expect(new Set(pack.items.map((i) => i.id)).size).toBe(8);
      for (const item of pack.items) {
        expect(item.imagePath).toMatch(/^\/assets\/vocab\/[a-z]+\/[a-z]+\.svg$/);
        expect(item.audio.speechText).toBeTruthy();
      }
    }

    expect(en.stories.books).toHaveLength(3);
    for (const book of en.stories.books) {
      expect(book.pages).toHaveLength(4);
      for (const p of book.pages) {
        expect(p.imagePath).toMatch(/^\/assets\/stories\/[a-z0-9-]+\.svg$/);
        expect(p.vocabulary.length).toBeGreaterThanOrEqual(2);
      }
    }

    expect(en.calculator.countingSymbols.map((s) => s.id)).toContain('apple');
    expect(en.calculator.countingSymbols.map((s) => s.id)).toContain('ball');
    expect(en.calculator.countingSymbols.map((s) => s.id)).toContain('duck');
  });

  it('validates Bengali and Hindi template packs with localized numerals and unicase config', () => {
    expect(bengaliTemplatePack.script.hasCase).toBe(false);
    expect(hindiTemplatePack.script.hasCase).toBe(false);
    expect(formatNumberForLanguage(12, bengaliTemplatePack)).toBe('১২');
    expect(formatNumberForLanguage(12, hindiTemplatePack)).toBe('१२');
    expect(formatNumberForLanguage(12, englishLanguagePack)).toBe('12');
    expect(bengaliTemplatePack.alphabet.letters[0].word).toContain('[TODO');
    expect(hindiTemplatePack.alphabet.letters[0].word).toContain('[TODO');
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
