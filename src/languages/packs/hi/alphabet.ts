import type { LetterEntry, LetterGroup } from '../../types';

interface RawHindiLetter {
  id: string;
  glyph: string;
  group: LetterGroup;
  word: string;
  phonicLabel: string;
  phonicSpeech: string;
  imageAssetId: string;
  imagePath: string;
  alt: string;
  color: string;
  colorDark: string;
  tint: string;
}

/**
 * Hindi Devanagari alphabet (स्वर + व्यंजन — 46 letters).
 * All strings are NFC-normalized. Data structure supports future conjuncts (संयुक्ताक्षर) via `group: 'conjunct'`.
 * Status: Draft — awaiting native Hindi speaker review before final pronunciation sign-off.
 */
const RAW_HINDI_LETTERS: RawHindiLetter[] = [
  // स्वर (13 vowels)
  { id: 'hi-v-01', glyph: 'अ', group: 'vowel', word: 'अनार', phonicLabel: 'अ ध्वनि', phonicSpeech: 'अ', imageAssetId: 'vocab-fruits-apple', imagePath: '/assets/vocab/fruits/apple.svg', alt: 'अ से अनार', color: '#FF6B6B', colorDark: '#D94343', tint: '#FFF0F0' },
  { id: 'hi-v-02', glyph: 'आ', group: 'vowel', word: 'आम', phonicLabel: 'आ ध्वनि', phonicSpeech: 'आ', imageAssetId: 'vocab-fruits-mango', imagePath: '/assets/vocab/fruits/mango.svg', alt: 'मीठा पीला आम', color: '#F59E0B', colorDark: '#B45309', tint: '#FFF8E1' },
  { id: 'hi-v-03', glyph: 'इ', group: 'vowel', word: 'इमली', phonicLabel: 'इ ध्वनि', phonicSpeech: 'इ', imageAssetId: 'vocab-fruits-banana', imagePath: '/assets/vocab/fruits/banana.svg', alt: 'खट्टी मीठी इमली', color: '#EAB308', colorDark: '#A16207', tint: '#FFFBE0' },
  { id: 'hi-v-04', glyph: 'ई', group: 'vowel', word: 'ईख', phonicLabel: 'ई ध्वनि', phonicSpeech: 'ई', imageAssetId: 'vocab-vegetables-corn', imagePath: '/assets/vocab/vegetables/corn.svg', alt: 'मीठी ईख', color: '#22C55E', colorDark: '#15803D', tint: '#ECFCF2' },
  { id: 'hi-v-05', glyph: 'उ', group: 'vowel', word: 'उल्लू', phonicLabel: 'उ ध्वनि', phonicSpeech: 'उ', imageAssetId: 'animal-owl', imagePath: '/assets/animals/owl.svg', alt: 'बड़ी आँखों वाला उल्लू', color: '#8B5CF6', colorDark: '#6D28D9', tint: '#F3EEFF' },
  { id: 'hi-v-06', glyph: 'ऊ', group: 'vowel', word: 'ऊन', phonicLabel: 'ऊ ध्वनि', phonicSpeech: 'ऊ', imageAssetId: 'vocab-objects-ball', imagePath: '/assets/vocab/objects/ball.svg', alt: 'गोल ऊन का गोला', color: '#EC4899', colorDark: '#BE185D', tint: '#FDF2F8' },
  { id: 'hi-v-07', glyph: 'ऋ', group: 'vowel', word: 'ऋतु', phonicLabel: 'ऋ ध्वनि', phonicSpeech: 'ऋ', imageAssetId: 'alphabet-en-r', imagePath: '/assets/alphabet/en/r.svg', alt: 'रंग-बिरंगा इंद्रधनुष', color: '#0EA5E9', colorDark: '#0369A1', tint: '#EBF8FF' },
  { id: 'hi-v-08', glyph: 'ए', group: 'vowel', word: 'एक', phonicLabel: 'ए ध्वनि', phonicSpeech: 'ए', imageAssetId: 'alphabet-en-s', imagePath: '/assets/alphabet/en/s.svg', alt: 'चमकता सूरज', color: '#F97316', colorDark: '#C2410C', tint: '#FFF4E6' },
  { id: 'hi-v-09', glyph: 'ऐ', group: 'vowel', word: 'ऐनक', phonicLabel: 'ऐ ध्वनि', phonicSpeech: 'ऐ', imageAssetId: 'vocab-objects-clock', imagePath: '/assets/vocab/objects/clock.svg', alt: 'ऐ अक्षर का चित्र', color: '#3B82F6', colorDark: '#1D4ED8', tint: '#EFF6FF' },
  { id: 'hi-v-10', glyph: 'ओ', group: 'vowel', word: 'ओस', phonicLabel: 'ओ ध्वनि', phonicSpeech: 'ओ', imageAssetId: 'vocab-objects-cup', imagePath: '/assets/vocab/objects/cup.svg', alt: 'पानी का कप', color: '#14B8A6', colorDark: '#0F766E', tint: '#EAFBF9' },
  { id: 'hi-v-11', glyph: 'औ', group: 'vowel', word: 'औषधि', phonicLabel: 'औ ध्वनि', phonicSpeech: 'औ', imageAssetId: 'vocab-fruits-orange', imagePath: '/assets/vocab/fruits/orange.svg', alt: 'ताज़ा फल', color: '#FB8500', colorDark: '#C96600', tint: '#FFF4E6' },
  { id: 'hi-v-12', glyph: 'अं', group: 'vowel', word: 'अंगूर', phonicLabel: 'अं ध्वनि', phonicSpeech: 'अं', imageAssetId: 'vocab-fruits-grapes', imagePath: '/assets/vocab/fruits/grapes.svg', alt: 'मीठे बैंगनी अंगूर', color: '#9333EA', colorDark: '#6B21A8', tint: '#FAF5FF' },
  { id: 'hi-v-13', glyph: 'अः', group: 'vowel', word: 'प्रातः', phonicLabel: 'अः ध्वनि', phonicSpeech: 'अः', imageAssetId: 'alphabet-en-s', imagePath: '/assets/alphabet/en/s.svg', alt: 'सुबह की धूप', color: '#F59E0B', colorDark: '#B45309', tint: '#FFF9E6' },

  // व्यंजन (33 consonants)
  { id: 'hi-c-01', glyph: 'क', group: 'consonant', word: 'कबूतर', phonicLabel: 'क ध्वनि', phonicSpeech: 'क', imageAssetId: 'animal-parrot', imagePath: '/assets/animals/parrot.svg', alt: 'प्यारा पक्षी', color: '#22C55E', colorDark: '#15803D', tint: '#EAFBF1' },
  { id: 'hi-c-02', glyph: 'ख', group: 'consonant', word: 'खरगोश', phonicLabel: 'ख ध्वनि', phonicSpeech: 'ख', imageAssetId: 'vocab-vegetables-carrot', imagePath: '/assets/vocab/vegetables/carrot.svg', alt: 'खरगोश की गाजर', color: '#F97316', colorDark: '#C2410C', tint: '#FFF4E6' },
  { id: 'hi-c-03', glyph: 'ग', group: 'consonant', word: 'गाय', phonicLabel: 'ग ध्वनि', phonicSpeech: 'ग', imageAssetId: 'animal-cow', imagePath: '/assets/animals/cow.svg', alt: 'प्यारी गाय', color: '#475569', colorDark: '#334155', tint: '#EEF7FF' },
  { id: 'hi-c-04', glyph: 'घ', group: 'consonant', word: 'घड़ी', phonicLabel: 'घ ध्वनि', phonicSpeech: 'घ', imageAssetId: 'vocab-objects-clock', imagePath: '/assets/vocab/objects/clock.svg', alt: 'टिक टिक घड़ी', color: '#EF4444', colorDark: '#B91C1C', tint: '#FEF2F2' },
  { id: 'hi-c-05', glyph: 'ङ', group: 'consonant', word: 'रंग', phonicLabel: 'ङ ध्वनि', phonicSpeech: 'ङ', imageAssetId: 'alphabet-en-r', imagePath: '/assets/alphabet/en/r.svg', alt: 'रंगीन इंद्रधनुष', color: '#EC4899', colorDark: '#BE185D', tint: '#FDF2F8' },
  { id: 'hi-c-06', glyph: 'च', group: 'consonant', word: 'चम्मच', phonicLabel: 'च ध्वनि', phonicSpeech: 'च', imageAssetId: 'vocab-objects-spoon', imagePath: '/assets/vocab/objects/spoon.svg', alt: 'चमकता चम्मच', color: '#64748B', colorDark: '#475569', tint: '#F1F5F9' },
  { id: 'hi-c-07', glyph: 'छ', group: 'consonant', word: 'छतरी', phonicLabel: 'छ ध्वनि', phonicSpeech: 'छ', imageAssetId: 'vocab-objects-umbrella', imagePath: '/assets/vocab/objects/umbrella.svg', alt: 'रंगीन छतरी', color: '#8B5CF6', colorDark: '#6D28D9', tint: '#F5F3FF' },
  { id: 'hi-c-08', glyph: 'ज', group: 'consonant', word: 'जहाज़', phonicLabel: 'ज ध्वनि', phonicSpeech: 'ज', imageAssetId: 'vocab-vehicles-boat', imagePath: '/assets/vocab/vehicles/boat.svg', alt: 'पानी का जहाज़', color: '#0EA5E9', colorDark: '#0369A1', tint: '#E6FAFF' },
  { id: 'hi-c-09', glyph: 'झ', group: 'consonant', word: 'झंडा', phonicLabel: 'झ ध्वनि', phonicSpeech: 'झ', imageAssetId: 'alphabet-en-k', imagePath: '/assets/alphabet/en/k.svg', alt: 'ऊपर उड़ती पतंग', color: '#3B82F6', colorDark: '#1D4ED8', tint: '#EBF5FF' },
  { id: 'hi-c-10', glyph: 'ञ', group: 'consonant', word: 'ज्ञान', phonicLabel: 'ञ ध्वनि', phonicSpeech: 'ञ', imageAssetId: 'vocab-objects-book', imagePath: '/assets/vocab/objects/book.svg', alt: 'चित्रों की किताब', color: '#F59E0B', colorDark: '#B45309', tint: '#FFF6E5' },
  { id: 'hi-c-11', glyph: 'ट', group: 'consonant', word: 'टमाटर', phonicLabel: 'ट ध्वनि', phonicSpeech: 'ट', imageAssetId: 'vocab-vegetables-tomato', imagePath: '/assets/vocab/vegetables/tomato.svg', alt: 'लाल टमाटर', color: '#EF4444', colorDark: '#B91C1C', tint: '#FFF0F0' },
  { id: 'hi-c-12', glyph: 'ठ', group: 'consonant', word: 'ठंडी खीरा', phonicLabel: 'ठ ध्वनि', phonicSpeech: 'ठ', imageAssetId: 'vocab-vegetables-cucumber', imagePath: '/assets/vocab/vegetables/cucumber.svg', alt: 'हरा ठंडा खीरा', color: '#10B981', colorDark: '#047857', tint: '#EAFBF0' },
  { id: 'hi-c-13', glyph: 'ड', group: 'consonant', word: 'डमरू', phonicLabel: 'ड ध्वनि', phonicSpeech: 'ड', imageAssetId: 'alphabet-en-x', imagePath: '/assets/alphabet/en/x.svg', alt: 'संगीत का बाजा', color: '#F43F5E', colorDark: '#BE123C', tint: '#FFF1F3' },
  { id: 'hi-c-14', glyph: 'ढ', group: 'consonant', word: 'ढोल', phonicLabel: 'ढ ध्वनि', phonicSpeech: 'ढ', imageAssetId: 'alphabet-en-v', imagePath: '/assets/alphabet/en/v.svg', alt: 'मजेदार बाजा', color: '#D97706', colorDark: '#9A4E00', tint: '#FFF6E8' },
  { id: 'hi-c-15', glyph: 'ण', group: 'consonant', word: 'हिरण', phonicLabel: 'ण ध्वनि', phonicSpeech: 'ण', imageAssetId: 'animal-goat', imagePath: '/assets/animals/goat.svg', alt: 'प्यारा जंगल मित्र', color: '#789262', colorDark: '#556B44', tint: '#F3F7EC' },
  { id: 'hi-c-16', glyph: 'त', group: 'consonant', word: 'तरबूज़', phonicLabel: 'त ध्वनि', phonicSpeech: 'त', imageAssetId: 'vocab-fruits-watermelon', imagePath: '/assets/vocab/fruits/watermelon.svg', alt: 'रसीला तरबूज़', color: '#22C55E', colorDark: '#15803D', tint: '#ECFCF2' },
  { id: 'hi-c-17', glyph: 'थ', group: 'consonant', word: 'थाली', phonicLabel: 'थ ध्वनि', phonicSpeech: 'थ', imageAssetId: 'vocab-fruits-apple', imagePath: '/assets/vocab/fruits/apple.svg', alt: 'फलों की थाली', color: '#EF4444', colorDark: '#B91C1C', tint: '#FFE8E8' },
  { id: 'hi-c-18', glyph: 'द', group: 'consonant', word: 'दूध', phonicLabel: 'द ध्वनि', phonicSpeech: 'द', imageAssetId: 'vocab-objects-cup', imagePath: '/assets/vocab/objects/cup.svg', alt: 'दूध का कप', color: '#0EA5E9', colorDark: '#0369A1', tint: '#E6F9FF' },
  { id: 'hi-c-19', glyph: 'ध', group: 'consonant', word: 'धनुष', phonicLabel: 'ध ध्वनि', phonicSpeech: 'ध', imageAssetId: 'alphabet-en-r', imagePath: '/assets/alphabet/en/r.svg', alt: 'सतरंगी धनुष', color: '#EC4899', colorDark: '#BE185D', tint: '#FDF2F8' },
  { id: 'hi-c-20', glyph: 'न', group: 'consonant', word: 'नाव', phonicLabel: 'न ध्वनि', phonicSpeech: 'न', imageAssetId: 'vocab-vehicles-boat', imagePath: '/assets/vocab/vehicles/boat.svg', alt: 'पानी की नाव', color: '#14B8A6', colorDark: '#0F766E', tint: '#E6FAFF' },
  { id: 'hi-c-21', glyph: 'प', group: 'consonant', word: 'पतंग', phonicLabel: 'प ध्वनि', phonicSpeech: 'प', imageAssetId: 'alphabet-en-k', imagePath: '/assets/alphabet/en/k.svg', alt: 'उड़ती पतंग', color: '#3B9EFF', colorDark: '#1A75CC', tint: '#EBF5FF' },
  { id: 'hi-c-22', glyph: 'फ', group: 'consonant', word: 'फल', phonicLabel: 'फ ध्वनि', phonicSpeech: 'फ', imageAssetId: 'vocab-fruits-strawberry', imagePath: '/assets/vocab/fruits/strawberry.svg', alt: 'मीठा फल', color: '#F43F5E', colorDark: '#BE123C', tint: '#FFF0F3' },
  { id: 'hi-c-23', glyph: 'ब', group: 'consonant', word: 'बस', phonicLabel: 'ब ध्वनि', phonicSpeech: 'ब', imageAssetId: 'vocab-vehicles-bus', imagePath: '/assets/vocab/vehicles/bus.svg', alt: 'पीली स्कूल बस', color: '#EAB308', colorDark: '#A16207', tint: '#FFF9DB' },
  { id: 'hi-c-24', glyph: 'भ', group: 'consonant', word: 'भालू', phonicLabel: 'भ ध्वनि', phonicSpeech: 'भ', imageAssetId: 'alphabet-en-b', imagePath: '/assets/alphabet/en/b.svg', alt: 'प्यारा भालू', color: '#A97155', colorDark: '#7D4E38', tint: '#FAF2EC' },
  { id: 'hi-c-25', glyph: 'म', group: 'consonant', word: 'मछली', phonicLabel: 'म ध्वनि', phonicSpeech: 'म', imageAssetId: 'alphabet-en-f', imagePath: '/assets/alphabet/en/f.svg', alt: 'तैरती मछली', color: '#2EC4B6', colorDark: '#169185', tint: '#E9FAF8' },
  { id: 'hi-c-26', glyph: 'य', group: 'consonant', word: 'यान', phonicLabel: 'य ध्वनि', phonicSpeech: 'य', imageAssetId: 'vocab-vehicles-airplane', imagePath: '/assets/vocab/vehicles/airplane.svg', alt: 'हवाई जहाज़', color: '#0EA5E9', colorDark: '#0369A1', tint: '#EBF8FF' },
  { id: 'hi-c-27', glyph: 'र', group: 'consonant', word: 'रेलगाड़ी', phonicLabel: 'र ध्वनि', phonicSpeech: 'र', imageAssetId: 'vocab-vehicles-train', imagePath: '/assets/vocab/vehicles/train.svg', alt: 'छुक-छुक रेलगाड़ी', color: '#3B82F6', colorDark: '#1D4ED8', tint: '#EEF2FF' },
  { id: 'hi-c-28', glyph: 'ल', group: 'consonant', word: 'लट्टू', phonicLabel: 'ल ध्वनि', phonicSpeech: 'ल', imageAssetId: 'alphabet-en-y', imagePath: '/assets/alphabet/en/y.svg', alt: 'घूमता खिलौना', color: '#10B981', colorDark: '#047857', tint: '#ECFDF5' },
  { id: 'hi-c-29', glyph: 'व', group: 'consonant', word: 'वानर', phonicLabel: 'व ध्वनि', phonicSpeech: 'व', imageAssetId: 'animal-monkey', imagePath: '/assets/animals/monkey.svg', alt: 'शरारती बंदर', color: '#8D5A36', colorDark: '#5C3A21', tint: '#F8EFE6' },
  { id: 'hi-c-30', glyph: 'श', group: 'consonant', word: 'शेर', phonicLabel: 'श ध्वनि', phonicSpeech: 'श', imageAssetId: 'animal-lion', imagePath: '/assets/animals/lion.svg', alt: 'जंगल का शेर', color: '#F59E0B', colorDark: '#B45309', tint: '#FFF6E5' },
  { id: 'hi-c-31', glyph: 'ष', group: 'consonant', word: 'षट्कोण', phonicLabel: 'ष ध्वनि', phonicSpeech: 'ष', imageAssetId: 'vocab-objects-clock', imagePath: '/assets/vocab/objects/clock.svg', alt: 'गोल आकृति', color: '#64748B', colorDark: '#475569', tint: '#F1F5F9' },
  { id: 'hi-c-32', glyph: 'स', group: 'consonant', word: 'सेब', phonicLabel: 'स ध्वनि', phonicSpeech: 'स', imageAssetId: 'vocab-fruits-apple', imagePath: '/assets/vocab/fruits/apple.svg', alt: 'मीठा लाल सेब', color: '#EF4444', colorDark: '#B91C1C', tint: '#FFE8E8' },
  { id: 'hi-c-33', glyph: 'ह', group: 'consonant', word: 'हाथी', phonicLabel: 'ह ध्वनि', phonicSpeech: 'ह', imageAssetId: 'animal-elephant', imagePath: '/assets/animals/elephant.svg', alt: 'बड़े कान वाला हाथी', color: '#64748B', colorDark: '#475569', tint: '#EBF2F7' },
];

export const HINDI_LETTERS: LetterEntry[] = RAW_HINDI_LETTERS.map((item) => {
  const glyph = item.glyph.normalize('NFC');
  const word = item.word.normalize('NFC');
  return {
    id: item.id,
    displayPrimary: glyph,
    displaySecondary: undefined,
    group: item.group,
    word,
    phonicLabel: item.phonicLabel.normalize('NFC'),
    color: item.color,
    colorDark: item.colorDark,
    tint: item.tint,
    imageAssetId: item.imageAssetId,
    imagePath: item.imagePath,
    imageAlt: item.alt.normalize('NFC'),
    audio: {
      letter: { speechText: glyph, speechRate: 0.85, speechPitch: 1.05 },
      word: { speechText: `${glyph} से ${word}`, speechRate: 0.88, speechPitch: 1.08 },
      phonic: { speechText: item.phonicSpeech.normalize('NFC'), speechRate: 0.82, speechPitch: 1.05 },
    },
  };
});
