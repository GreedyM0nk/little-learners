import { describe, expect, it, beforeEach, vi } from 'vitest';
import { englishLanguagePack } from './packs/en';
import { bengaliLanguagePack } from './packs/bn';
import { hindiLanguagePack } from './packs/hi';
import { formatNumberForLanguage } from './formatters';
import {
  applyNumber,
  applyOperator,
  createInitialCalculatorState,
  evaluateCalculator,
  formatExpression,
  VISUAL_COUNTING_RULES,
} from '@/modules/calculator/engine';
import { AudioService } from '@/core/audio/audioService';
import {
  applyProgressEvent,
  migrateProgressSnapshot,
} from '@/core/progress/indexedDbTracker';
import { languageRegistry } from './registry';
import { ensureLanguagePackLoaded, registerBuiltInLanguages } from '@/core/i18n';
import { loadPreferences } from '@/core/storage/preferences';

function collectLeafPaths(obj: unknown, prefix = ''): Map<string, string> {
  const map = new Map<string, string>();
  if (typeof obj === 'string') {
    map.set(prefix, obj);
    return map;
  }
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      const next = prefix ? `${prefix}.${k}` : k;
      for (const [p, val] of collectLeafPaths(v, next)) {
        map.set(p, val);
      }
    }
  }
  return map;
}

describe('Phase 5 Multilingual Integrity (en, bn, hi)', () => {
  const packs = [englishLanguagePack, bengaliLanguagePack, hindiLanguagePack];

  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('registers lazy Bengali and Hindi packs and loads them cleanly', async () => {
    languageRegistry.clear();
    registerBuiltInLanguages();
    expect(languageRegistry.has('en')).toBe(true);
    expect(languageRegistry.has('bn')).toBe(true);
    expect(languageRegistry.has('hi')).toBe(true);
    expect(languageRegistry.isLoaded('bn')).toBe(false);
    expect(languageRegistry.isLoaded('hi')).toBe(false);

    const bn = await ensureLanguagePackLoaded('bn');
    const hi = await ensureLanguagePackLoaded('hi');
    expect(bn.code).toBe('bn');
    expect(hi.code).toBe('hi');
    expect(languageRegistry.isLoaded('bn')).toBe(true);
    expect(languageRegistry.isLoaded('hi')).toBe(true);
  });

  it('has 100% UI translation key parity with zero empty strings or TODO placeholders', () => {
    const enLeaves = collectLeafPaths(englishLanguagePack.translations);
    expect(enLeaves.size).toBeGreaterThan(150);

    for (const pack of [bengaliLanguagePack, hindiLanguagePack]) {
      const leaves = collectLeafPaths(pack.translations);
      for (const key of enLeaves.keys()) {
        const val = leaves.get(key);
        expect(val, `Missing key "${key}" in ${pack.code}`).toBeDefined();
        expect(val!.trim().length, `Empty value for "${key}" in ${pack.code}`).toBeGreaterThan(0);
        expect(val, `Placeholder text in "${key}" for ${pack.code}`).not.toMatch(/\[TODO/i);
      }
    }
  });

  it('preserves identical stable IDs across colors, shapes, numbers, vocabulary, and stories', () => {
    const enColorIds = englishLanguagePack.colors.items.map((c) => c.id);
    const enShapeIds = englishLanguagePack.shapes.items.map((s) => s.id);
    const enStoryIds = englishLanguagePack.stories.books.map((b) => b.id);
    const enAnimalIds = englishLanguagePack.animals.items.map((a) => a.id);
    const enFruitIds = englishLanguagePack.fruits.items.map((i) => i.id);
    const enVegIds = englishLanguagePack.vegetables.items.map((i) => i.id);
    const enVehIds = englishLanguagePack.vehicles.items.map((i) => i.id);
    const enObjIds = englishLanguagePack.objects.items.map((i) => i.id);

    for (const pack of [bengaliLanguagePack, hindiLanguagePack]) {
      expect(pack.colors.items.map((c) => c.id)).toEqual(enColorIds);
      expect(pack.shapes.items.map((s) => s.id)).toEqual(enShapeIds);
      expect(pack.numbers.items).toHaveLength(21);
      expect(pack.animals.items.map((a) => a.id)).toEqual(enAnimalIds);
      expect(pack.fruits.items.map((i) => i.id)).toEqual(enFruitIds);
      expect(pack.vegetables.items.map((i) => i.id)).toEqual(enVegIds);
      expect(pack.vehicles.items.map((i) => i.id)).toEqual(enVehIds);
      expect(pack.objects.items.map((i) => i.id)).toEqual(enObjIds);
      expect(pack.stories.books.map((b) => b.id)).toEqual(enStoryIds);
      for (const book of pack.stories.books) {
        expect(book.pages).toHaveLength(4);
      }
      // Keep animal match-sound disabled until authentic recordings exist
      expect(pack.animals.items.every((a) => a.secondaryAudioVerified === false)).toBe(true);
    }
  });

  it('provides authentic NFC-normalized Bengali (50) and Hindi (46) alphabets grouped into vowels and consonants', () => {
    const bnVowels = bengaliLanguagePack.alphabet.letters.filter((l) => l.group === 'vowel');
    const bnConsonants = bengaliLanguagePack.alphabet.letters.filter((l) => l.group === 'consonant');
    expect(bnVowels).toHaveLength(11);
    expect(bnConsonants).toHaveLength(39);
    for (const l of bengaliLanguagePack.alphabet.letters) {
      expect(l.displayPrimary).toBe(l.displayPrimary.normalize('NFC'));
      expect(l.displayPrimary).toMatch(/[\u0980-\u09FF]/);
      expect(l.transliteration).toBeUndefined();
    }

    const hiVowels = hindiLanguagePack.alphabet.letters.filter((l) => l.group === 'vowel');
    const hiConsonants = hindiLanguagePack.alphabet.letters.filter((l) => l.group === 'consonant');
    expect(hiVowels).toHaveLength(13);
    expect(hiConsonants).toHaveLength(33);
    for (const l of hindiLanguagePack.alphabet.letters) {
      expect(l.displayPrimary).toBe(l.displayPrimary.normalize('NFC'));
      expect(l.displayPrimary).toMatch(/[\u0900-\u097F]/);
      expect(l.transliteration).toBeUndefined();
    }
  });

  it('formats localized numerals and computes identical calculator arithmetic across all 3 languages', () => {
    expect(formatNumberForLanguage(20, englishLanguagePack)).toBe('20');
    expect(formatNumberForLanguage(20, bengaliLanguagePack)).toBe('২০');
    expect(formatNumberForLanguage(20, hindiLanguagePack)).toBe('२०');

    let state = createInitialCalculatorState();
    state = applyNumber(state, 2, VISUAL_COUNTING_RULES);
    state = applyOperator(state, '+');
    state = applyNumber(state, 3, VISUAL_COUNTING_RULES);
    state = evaluateCalculator(state, VISUAL_COUNTING_RULES);

    expect(state.result).toBe(5);
    expect(formatExpression(state, packs[0].script.numerals)).toBe('2 + 3 = 5');
    expect(formatExpression(state, packs[1].script.numerals)).toBe('২ + ৩ = ৫');
    expect(formatExpression(state, packs[2].script.numerals)).toBe('२ + ३ = ५');
  });

  it('blocks English voice from reading Bengali/Hindi text and selects matching locale voice when available', async () => {
    const speakMock = vi.fn((u: SpeechSynthesisUtterance) => u.onend?.(new Event('end') as SpeechSynthesisEvent));
    const cancelMock = vi.fn();
    let mockVoices: SpeechSynthesisVoice[] = [
      { lang: 'en-US', name: 'English US' } as SpeechSynthesisVoice,
    ];

    const originalSpeechSynthesis = window.speechSynthesis;
    window.speechSynthesis = {
      speak: speakMock,
      cancel: cancelMock,
      getVoices: () => mockVoices,
    } as unknown as SpeechSynthesis;

    try {
      const svc = new AudioService();
      svc.configure({ voiceEnabled: true, sfxEnabled: true, speechVolume: 0.9, locale: 'bn-IN' });

      // Only English voice exists -> must NOT speak Bengali with English voice
      await svc.speak('আম', { locale: 'bn-IN' });
      expect(speakMock).not.toHaveBeenCalled();
      expect(svc.getVoiceUnavailableLocale()).toBe('bn-IN');

      // Now simulate a matching Hindi voice installed
      mockVoices = [
        { lang: 'en-US', name: 'English US' } as SpeechSynthesisVoice,
        { lang: 'hi-IN', name: 'Hindi India' } as SpeechSynthesisVoice,
      ];
      await svc.speak('आम', { locale: 'hi-IN' });
      expect(speakMock).toHaveBeenCalledTimes(1);
      expect(speakMock.mock.calls[0][0].voice?.lang).toBe('hi-IN');
      expect(svc.getVoiceUnavailableLocale()).toBeNull();
    } finally {
      window.speechSynthesis = originalSpeechSynthesis;
    }
  });

  it('migrates Phase 4 (v1) IndexedDB snapshots to v2 and keeps per-language progress isolated', () => {
    const v1Snapshot = {
      version: 1,
      lastVisitedModule: 'animals',
      lastVisitedAt: 1000,
      modules: {
        'en:alphabet': {
          moduleId: 'alphabet',
          languageCode: 'en',
          sessionsCount: 2,
          itemsExplored: ['a', 'b'],
          quizAttempts: 3,
          bestQuizScore: 2,
          completedCount: 2,
          lastVisitedAt: 900,
        },
      },
      learnedVocabulary: ['alphabet:a', 'alphabet:b'],
      completedStories: ['sunny-garden'],
      recentActivity: [],
    };

    const migrated = migrateProgressSnapshot(v1Snapshot);
    expect(migrated.version).toBe(2);
    expect(migrated.learnedLettersByLanguage.en).toEqual(['a', 'b']);
    expect(migrated.completedStoriesByLanguage.en).toEqual(['sunny-garden']);

    // Add Bengali activity without erasing English progress
    let next = applyProgressEvent(migrated, {
      moduleId: 'alphabet',
      languageCode: 'bn',
      type: 'item_viewed',
      itemId: 'bn-v-01',
      timestamp: 2000,
    });
    next = applyProgressEvent(next, {
      moduleId: 'stories',
      languageCode: 'hi',
      type: 'activity_completed',
      itemId: 'story:pip-blue-bus',
      timestamp: 3000,
    });

    expect(next.learnedLettersByLanguage.en).toEqual(['a', 'b']);
    expect(next.learnedLettersByLanguage.bn).toEqual(['bn-v-01']);
    expect(next.completedStoriesByLanguage.en).toEqual(['sunny-garden']);
    expect(next.completedStoriesByLanguage.hi).toEqual(['pip-blue-bus']);
    expect(next.activeLanguage).toBe('hi');
  });

  it('migrates v3 preferences cleanly with default enabledLanguages', () => {
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ version: 3, language: 'bn', themeId: 'sky' })
    );
    const loaded = loadPreferences();
    expect(loaded.version).toBeGreaterThanOrEqual(4);
    expect(loaded.language).toBe('bn');
    expect(loaded.enabledLanguages).toEqual(['en', 'bn', 'hi']);
  });
});
