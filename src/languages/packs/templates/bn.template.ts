import type { LanguagePack } from '../../types';
import { englishLanguagePack } from '../en';

/**
 * BENGALI (বাংলা) LANGUAGE PACK — TEMPLATE ONLY
 *
 * Status: PLACEHOLDER / NOT REGISTERED BY DEFAULT.
 * This template demonstrates how a unicase, non-Latin script with localized
 * numerals (০–৯) plugs cleanly into Little Learners without modifying any UI code.
 *
 * Before enabling in production:
 * 1. Replace every `[TODO: ...]` label with native-speaker-reviewed Bengali copy.
 * 2. Expand `alphabet.letters` with the full Bengali স্বরবর্ণ (vowels) & ব্যঞ্জনবর্ণ (consonants).
 * 3. Supply verified Bengali illustrations and recorded MP3/OGG speech clips.
 * 4. Register in `src/core/i18n/index.ts` via `registerLanguagePack(bengaliTemplatePack)`.
 */
export const bengaliTemplatePack: LanguagePack = {
  ...englishLanguagePack,
  code: 'bn',
  locale: 'bn-IN',
  nativeName: 'বাংলা (Template)',
  script: {
    direction: 'ltr',
    hasCase: false, // Bengali script does not distinguish uppercase/lowercase.
    fontFamily: '"Noto Sans Bengali", "Hind Siliguri", system-ui, sans-serif',
    scriptName: 'Bengali Script',
    numerals: ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'],
    gridColumns: { base: 3, sm: 4, md: 5, lg: 6 },
  },
  alphabet: {
    letters: [
      {
        ...englishLanguagePack.alphabet.letters[0],
        id: 'bn-a',
        displayPrimary: 'অ',
        displaySecondary: undefined,
        transliteration: 'o',
        word: '[TODO: অজগর / Ajagar]',
        phonicLabel: '[TODO: /ɔ/]',
        imageAlt: '[TODO: Bengali illustration description for অ]',
        audio: {
          letter: { speechText: 'অ' },
          word: { speechText: '[TODO: অ-তে অজগর]' },
          phonic: { speechText: '[TODO: অ]' },
        },
      },
      {
        ...englishLanguagePack.alphabet.letters[1],
        id: 'bn-aa',
        displayPrimary: 'আ',
        displaySecondary: undefined,
        transliteration: 'aa',
        word: '[TODO: আম / Mango]',
        phonicLabel: '[TODO: /a/]',
        imageAlt: '[TODO: Bengali illustration description for আ]',
        audio: {
          letter: { speechText: 'আ' },
          word: { speechText: '[TODO: আ-তে আম]' },
          phonic: { speechText: '[TODO: আ]' },
        },
      },
    ],
    quiz: {
      promptTemplate: '[TODO: {{letter}} অক্ষরটি খুঁজে বের করো]',
      successPhrases: [{ speechText: '[TODO: দারুণ করেছো!]' }],
      retryPhrases: [{ speechText: '[TODO: আরেকবার চেষ্টা করো!]' }],
    },
  },
  colors: {
    ...englishLanguagePack.colors,
    items: englishLanguagePack.colors.items.map((item) => ({
      ...item,
      name: `[TODO bn: ${item.name}]`,
      audio: { speechText: `[TODO bn: ${item.name}]` },
    })),
  },
  shapes: {
    ...englishLanguagePack.shapes,
    items: englishLanguagePack.shapes.items.map((item) => ({
      ...item,
      name: `[TODO bn: ${item.name}]`,
      hint: `[TODO bn: ${item.hint}]`,
      audio: { speechText: `[TODO bn: ${item.name}]` },
    })),
  },
  numbers: {
    ...englishLanguagePack.numbers,
    items: englishLanguagePack.numbers.items.map((item) => ({
      ...item,
      word: `[TODO bn: ${item.word}]`,
      audio: { speechText: `[TODO bn: ${item.word}]` },
    })),
  },
};
