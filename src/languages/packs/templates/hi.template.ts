import type { LanguagePack } from '../../types';
import { englishLanguagePack } from '../en';

/**
 * HINDI (हिन्दी) LANGUAGE PACK — TEMPLATE ONLY
 *
 * Status: PLACEHOLDER / NOT REGISTERED BY DEFAULT.
 * This template demonstrates how Devanagari (unicase, localized numerals ०–९,
 * variable alphabet length) plugs cleanly into Little Learners without UI changes.
 *
 * Before enabling in production:
 * 1. Replace every `[TODO: ...]` label with native-speaker-reviewed Hindi copy.
 * 2. Expand `alphabet.letters` with full Hindi स्वर (vowels) & व्यंजन (consonants).
 * 3. Supply verified Hindi illustrations and recorded MP3/OGG speech clips.
 * 4. Register in `src/core/i18n/index.ts` via `registerLanguagePack(hindiTemplatePack)`.
 */
export const hindiTemplatePack: LanguagePack = {
  ...englishLanguagePack,
  code: 'hi',
  locale: 'hi-IN',
  nativeName: 'हिन्दी (Template)',
  script: {
    direction: 'ltr',
    hasCase: false, // Devanagari script does not distinguish uppercase/lowercase.
    fontFamily: '"Noto Sans Devanagari", "Hind", system-ui, sans-serif',
    scriptName: 'Devanagari',
    numerals: ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
    gridColumns: { base: 3, sm: 4, md: 5, lg: 6 },
  },
  alphabet: {
    letters: [
      {
        ...englishLanguagePack.alphabet.letters[0],
        id: 'hi-a',
        displayPrimary: 'अ',
        displaySecondary: undefined,
        transliteration: 'a',
        word: '[TODO: अनार / Pomegranate]',
        phonicLabel: '[TODO: /ə/]',
        imageAlt: '[TODO: Hindi illustration description for अ]',
        audio: {
          letter: { speechText: 'अ' },
          word: { speechText: '[TODO: अ से अनार]' },
          phonic: { speechText: '[TODO: अ]' },
        },
      },
      {
        ...englishLanguagePack.alphabet.letters[1],
        id: 'hi-aa',
        displayPrimary: 'आ',
        displaySecondary: undefined,
        transliteration: 'aa',
        word: '[TODO: आम / Mango]',
        phonicLabel: '[TODO: /aː/]',
        imageAlt: '[TODO: Hindi illustration description for आ]',
        audio: {
          letter: { speechText: 'आ' },
          word: { speechText: '[TODO: आ से आम]' },
          phonic: { speechText: '[TODO: आ]' },
        },
      },
    ],
    quiz: {
      promptTemplate: '[TODO: अक्षर {{letter}} ढूँढो]',
      successPhrases: [{ speechText: '[TODO: शाबाश! बहुत अच्छा!]' }],
      retryPhrases: [{ speechText: '[TODO: फिर से कोशिश करो!]' }],
    },
  },
  colors: {
    ...englishLanguagePack.colors,
    items: englishLanguagePack.colors.items.map((item) => ({
      ...item,
      name: `[TODO hi: ${item.name}]`,
      audio: { speechText: `[TODO hi: ${item.name}]` },
    })),
  },
  shapes: {
    ...englishLanguagePack.shapes,
    items: englishLanguagePack.shapes.items.map((item) => ({
      ...item,
      name: `[TODO hi: ${item.name}]`,
      hint: `[TODO hi: ${item.hint}]`,
      audio: { speechText: `[TODO hi: ${item.name}]` },
    })),
  },
  numbers: {
    ...englishLanguagePack.numbers,
    items: englishLanguagePack.numbers.items.map((item) => ({
      ...item,
      word: `[TODO hi: ${item.word}]`,
      audio: { speechText: `[TODO hi: ${item.word}]` },
    })),
  },
};
