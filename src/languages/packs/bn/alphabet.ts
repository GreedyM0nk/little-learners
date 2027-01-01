import type { LetterEntry, LetterGroup } from '../../types';

interface RawBengaliLetter {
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
 * Bengali script alphabet (স্বরবর্ণ + ব্যঞ্জনবর্ণ — 50 letters).
 * All strings are NFC-normalized. Data structure supports future conjuncts (যুক্তবর্ণ) via `group: 'conjunct'`.
 * Status: Draft — awaiting native Bengali speaker review before final pronunciation sign-off.
 */
const RAW_BENGALI_LETTERS: RawBengaliLetter[] = [
  // স্বরবর্ণ (11 vowels)
  { id: 'bn-v-01', glyph: 'অ', group: 'vowel', word: 'অজগর', phonicLabel: 'অ ধ্বনি', phonicSpeech: 'অ', imageAssetId: 'vocab-objects-ball', imagePath: '/assets/animals/duck.svg', alt: 'অ অক্ষরের ছবি', color: '#FF6B6B', colorDark: '#D94343', tint: '#FFF0F0' },
  { id: 'bn-v-02', glyph: 'আ', group: 'vowel', word: 'আম', phonicLabel: 'আ ধ্বনি', phonicSpeech: 'আ', imageAssetId: 'vocab-fruits-mango', imagePath: '/assets/vocab/fruits/mango.svg', alt: 'মিষ্টি হলুদ আম', color: '#F59E0B', colorDark: '#B45309', tint: '#FFF8E1' },
  { id: 'bn-v-03', glyph: 'ই', group: 'vowel', word: 'ইঁদুর', phonicLabel: 'ই ধ্বনি', phonicSpeech: 'ই', imageAssetId: 'animal-cat', imagePath: '/assets/animals/cat.svg', alt: 'ই অক্ষরের বন্ধু', color: '#3B82F6', colorDark: '#1D4ED8', tint: '#EFF6FF' },
  { id: 'bn-v-04', glyph: 'ঈ', group: 'vowel', word: 'ঈগল', phonicLabel: 'ঈ ধ্বনি', phonicSpeech: 'ঈ', imageAssetId: 'animal-parrot', imagePath: '/assets/animals/parrot.svg', alt: 'উড়ন্ত পাখি', color: '#0EA5E9', colorDark: '#0369A1', tint: '#EBF8FF' },
  { id: 'bn-v-05', glyph: 'উ', group: 'vowel', word: 'উট', phonicLabel: 'উ ধ্বনি', phonicSpeech: 'উ', imageAssetId: 'animal-horse', imagePath: '/assets/animals/horse.svg', alt: 'উ অক্ষরের ছবি', color: '#A97155', colorDark: '#784E37', tint: '#FAF2E6' },
  { id: 'bn-v-06', glyph: 'ঊ', group: 'vowel', word: 'ঊষা', phonicLabel: 'ঊ ধ্বনি', phonicSpeech: 'ঊ', imageAssetId: 'alphabet-en-s', imagePath: '/assets/alphabet/en/s.svg', alt: 'সকালের রোদ', color: '#F97316', colorDark: '#C2410C', tint: '#FFF4E6' },
  { id: 'bn-v-07', glyph: 'ঋ', group: 'vowel', word: 'ঋতু', phonicLabel: 'ঋ ধ্বনি', phonicSpeech: 'ঋ', imageAssetId: 'alphabet-en-r', imagePath: '/assets/alphabet/en/r.svg', alt: 'রঙিন রামধনু', color: '#EC4899', colorDark: '#BE185D', tint: '#FDF2F8' },
  { id: 'bn-v-08', glyph: 'এ', group: 'vowel', word: 'একতারা', phonicLabel: 'এ ধ্বনি', phonicSpeech: 'এ', imageAssetId: 'alphabet-en-v', imagePath: '/assets/alphabet/en/v.svg', alt: 'বাজনার ছবি', color: '#8B5CF6', colorDark: '#6D28D9', tint: '#F3EEFF' },
  { id: 'bn-v-09', glyph: 'ঐ', group: 'vowel', word: 'ঐরাবত', phonicLabel: 'ঐ ধ্বনি', phonicSpeech: 'ঐ', imageAssetId: 'animal-elephant', imagePath: '/assets/animals/elephant.svg', alt: 'বড় হাতি', color: '#64748B', colorDark: '#475569', tint: '#EBF2F7' },
  { id: 'bn-v-10', glyph: 'ও', group: 'vowel', word: 'ওল', phonicLabel: 'ও ধ্বনি', phonicSpeech: 'ও', imageAssetId: 'vocab-vegetables-potato', imagePath: '/assets/vocab/vegetables/potato.svg', alt: 'বাগানের সবজি', color: '#10B981', colorDark: '#047857', tint: '#ECFDF5' },
  { id: 'bn-v-11', glyph: 'ঔ', group: 'vowel', word: 'ঔষধ', phonicLabel: 'ঔ ধ্বনি', phonicSpeech: 'ঔ', imageAssetId: 'vocab-objects-cup', imagePath: '/assets/vocab/objects/cup.svg', alt: 'ছোট্ট কাপ', color: '#14B8A6', colorDark: '#0F766E', tint: '#EAFBF9' },

  // ব্যঞ্জনবর্ণ (39 consonants)
  { id: 'bn-c-01', glyph: 'ক', group: 'consonant', word: 'কলা', phonicLabel: 'ক ধ্বনি', phonicSpeech: 'ক', imageAssetId: 'vocab-fruits-banana', imagePath: '/assets/vocab/fruits/banana.svg', alt: 'হলুদ পাকা কলা', color: '#EAB308', colorDark: '#A16207', tint: '#FFFBE0' },
  { id: 'bn-c-02', glyph: 'খ', group: 'consonant', word: 'খরগোশ', phonicLabel: 'খ ধ্বনি', phonicSpeech: 'খ', imageAssetId: 'vocab-vegetables-carrot', imagePath: '/assets/vocab/vegetables/carrot.svg', alt: 'খরগোশের প্রিয় গাজর', color: '#F97316', colorDark: '#C2410C', tint: '#FFF4E6' },
  { id: 'bn-c-03', glyph: 'গ', group: 'consonant', word: 'গরু', phonicLabel: 'গ ধ্বনি', phonicSpeech: 'গ', imageAssetId: 'animal-cow', imagePath: '/assets/animals/cow.svg', alt: 'শান্ত গরু', color: '#475569', colorDark: '#334155', tint: '#EEF7FF' },
  { id: 'bn-c-04', glyph: 'ঘ', group: 'consonant', word: 'ঘড়ি', phonicLabel: 'ঘ ধ্বনি', phonicSpeech: 'ঘ', imageAssetId: 'vocab-objects-clock', imagePath: '/assets/vocab/objects/clock.svg', alt: 'টিক টিক ঘড়ি', color: '#EF4444', colorDark: '#B91C1C', tint: '#FEF2F2' },
  { id: 'bn-c-05', glyph: 'ঙ', group: 'consonant', word: 'ব্যাঙ', phonicLabel: 'ঙ ধ্বনি', phonicSpeech: 'ঙ', imageAssetId: 'alphabet-en-t', imagePath: '/assets/alphabet/en/t.svg', alt: 'সবুজ বন্ধু', color: '#22C55E', colorDark: '#15803D', tint: '#ECFCF2' },
  { id: 'bn-c-06', glyph: 'চ', group: 'consonant', word: 'চামচ', phonicLabel: 'চ ধ্বনি', phonicSpeech: 'চ', imageAssetId: 'vocab-objects-spoon', imagePath: '/assets/vocab/objects/spoon.svg', alt: 'চকচকে চামচ', color: '#64748B', colorDark: '#475569', tint: '#F1F5F9' },
  { id: 'bn-c-07', glyph: 'ছ', group: 'consonant', word: 'ছাতা', phonicLabel: 'ছ ধ্বনি', phonicSpeech: 'ছ', imageAssetId: 'vocab-objects-umbrella', imagePath: '/assets/vocab/objects/umbrella.svg', alt: 'রঙিন ছাতা', color: '#8B5CF6', colorDark: '#6D28D9', tint: '#F5F3FF' },
  { id: 'bn-c-08', glyph: 'জ', group: 'consonant', word: 'জাহাজ', phonicLabel: 'জ ধ্বনি', phonicSpeech: 'জ', imageAssetId: 'vocab-vehicles-boat', imagePath: '/assets/vocab/vehicles/boat.svg', alt: 'জলের নৌকা', color: '#0EA5E9', colorDark: '#0369A1', tint: '#E6FAFF' },
  { id: 'bn-c-09', glyph: 'ঝ', group: 'consonant', word: 'ঝুড়ি', phonicLabel: 'ঝ ধ্বনি', phonicSpeech: 'ঝ', imageAssetId: 'vocab-fruits-grapes', imagePath: '/assets/vocab/fruits/grapes.svg', alt: 'ফলের ঝুড়ি', color: '#9333EA', colorDark: '#6B21A8', tint: '#FAF5FF' },
  { id: 'bn-c-10', glyph: 'ঞ', group: 'consonant', word: 'মিঞা', phonicLabel: 'ঞ ধ্বনি', phonicSpeech: 'ঞ', imageAssetId: 'animal-cat', imagePath: '/assets/animals/cat.svg', alt: 'ছোট্ট বিড়াল', color: '#FF9F1C', colorDark: '#CC7600', tint: '#FFF2DC' },
  { id: 'bn-c-11', glyph: 'ট', group: 'consonant', word: 'টমেটো', phonicLabel: 'ট ধ্বনি', phonicSpeech: 'ট', imageAssetId: 'vocab-vegetables-tomato', imagePath: '/assets/vocab/vegetables/tomato.svg', alt: 'লাল টমেটো', color: '#EF4444', colorDark: '#B91C1C', tint: '#FFF0F0' },
  { id: 'bn-c-12', glyph: 'ঠ', group: 'consonant', word: 'ঠোঁট', phonicLabel: 'ঠ ধ্বনি', phonicSpeech: 'ঠ', imageAssetId: 'animal-duck', imagePath: '/assets/animals/duck.svg', alt: 'হাঁসের ঠোঁট', color: '#EAB308', colorDark: '#A16207', tint: '#FFF9D6' },
  { id: 'bn-c-13', glyph: 'ড', group: 'consonant', word: 'ডিম', phonicLabel: 'ড ধ্বনি', phonicSpeech: 'ড', imageAssetId: 'alphabet-en-n', imagePath: '/assets/alphabet/en/n.svg', alt: 'পাখির বাসা ও ডিম', color: '#B07D56', colorDark: '#7F5536', tint: '#F8F2EC' },
  { id: 'bn-c-14', glyph: 'ঢ', group: 'consonant', word: 'ঢোল', phonicLabel: 'ঢ ধ্বনি', phonicSpeech: 'ঢ', imageAssetId: 'alphabet-en-x', imagePath: '/assets/alphabet/en/x.svg', alt: 'গানের বাজনা', color: '#F43F5E', colorDark: '#BE123C', tint: '#FFF1F3' },
  { id: 'bn-c-15', glyph: 'ণ', group: 'consonant', word: 'হরিণ', phonicLabel: 'ণ ধ্বনি', phonicSpeech: 'ণ', imageAssetId: 'animal-goat', imagePath: '/assets/animals/goat.svg', alt: 'বনের বন্ধু', color: '#789262', colorDark: '#556B44', tint: '#F3F7EC' },
  { id: 'bn-c-16', glyph: 'ত', group: 'consonant', word: 'তরমুজ', phonicLabel: 'ত ধ্বনি', phonicSpeech: 'ত', imageAssetId: 'vocab-fruits-watermelon', imagePath: '/assets/vocab/fruits/watermelon.svg', alt: 'রসালো তরমুজ', color: '#22C55E', colorDark: '#15803D', tint: '#ECFCF2' },
  { id: 'bn-c-17', glyph: 'থ', group: 'consonant', word: 'থালা', phonicLabel: 'থ ধ্বনি', phonicSpeech: 'থ', imageAssetId: 'vocab-fruits-apple', imagePath: '/assets/vocab/fruits/apple.svg', alt: 'ফলের থালা', color: '#EF4444', colorDark: '#B91C1C', tint: '#FFE8E8' },
  { id: 'bn-c-18', glyph: 'দ', group: 'consonant', word: 'দুধ', phonicLabel: 'দ ধ্বনি', phonicSpeech: 'দ', imageAssetId: 'vocab-objects-cup', imagePath: '/assets/vocab/objects/cup.svg', alt: 'এক কাপ দুধ', color: '#0EA5E9', colorDark: '#0369A1', tint: '#E6F9FF' },
  { id: 'bn-c-19', glyph: 'ধ', group: 'consonant', word: 'ধনুক', phonicLabel: 'ধ ধ্বনি', phonicSpeech: 'ধ', imageAssetId: 'alphabet-en-r', imagePath: '/assets/alphabet/en/r.svg', alt: 'রামধনু', color: '#EC4899', colorDark: '#BE185D', tint: '#FDF2F8' },
  { id: 'bn-c-20', glyph: 'ন', group: 'consonant', word: 'নৌকা', phonicLabel: 'ন ধ্বনি', phonicSpeech: 'ন', imageAssetId: 'vocab-vehicles-boat', imagePath: '/assets/vocab/vehicles/boat.svg', alt: 'পালতোলা নৌকা', color: '#14B8A6', colorDark: '#0F766E', tint: '#E6FAFF' },
  { id: 'bn-c-21', glyph: 'প', group: 'consonant', word: 'পাখি', phonicLabel: 'প ধ্বনি', phonicSpeech: 'প', imageAssetId: 'animal-parrot', imagePath: '/assets/animals/parrot.svg', alt: 'রঙিন টিয়া পাখি', color: '#22C55E', colorDark: '#15803D', tint: '#EAFBF1' },
  { id: 'bn-c-22', glyph: 'ফ', group: 'consonant', word: 'ফল', phonicLabel: 'ফ ধ্বনি', phonicSpeech: 'ফ', imageAssetId: 'vocab-fruits-strawberry', imagePath: '/assets/vocab/fruits/strawberry.svg', alt: 'মিষ্টি ফল', color: '#F43F5E', colorDark: '#BE123C', tint: '#FFF0F3' },
  { id: 'bn-c-23', glyph: 'ব', group: 'consonant', word: 'বই', phonicLabel: 'ব ধ্বনি', phonicSpeech: 'ব', imageAssetId: 'vocab-objects-book', imagePath: '/assets/vocab/objects/book.svg', alt: 'ছবির বই', color: '#F97316', colorDark: '#C2410C', tint: '#FFF3E6' },
  { id: 'bn-c-24', glyph: 'ভ', group: 'consonant', word: 'ভালুক', phonicLabel: 'ভ ধ্বনি', phonicSpeech: 'ভ', imageAssetId: 'alphabet-en-b', imagePath: '/assets/alphabet/en/b.svg', alt: 'মিষ্টি ভালুক', color: '#A97155', colorDark: '#7D4E38', tint: '#FAF2EC' },
  { id: 'bn-c-25', glyph: 'ম', group: 'consonant', word: 'মাছ', phonicLabel: 'ম ধ্বনি', phonicSpeech: 'ম', imageAssetId: 'alphabet-en-f', imagePath: '/assets/alphabet/en/f.svg', alt: 'সাঁতার কাটা মাছ', color: '#2EC4B6', colorDark: '#169185', tint: '#E9FAF8' },
  { id: 'bn-c-26', glyph: 'য', group: 'consonant', word: 'যানবাহন', phonicLabel: 'য ধ্বনি', phonicSpeech: 'য', imageAssetId: 'vocab-vehicles-bus', imagePath: '/assets/vocab/vehicles/bus.svg', alt: 'হলুদ বাস', color: '#EAB308', colorDark: '#A16207', tint: '#FFF9DB' },
  { id: 'bn-c-27', glyph: 'র', group: 'consonant', word: 'রেলগাড়ি', phonicLabel: 'র ধ্বনি', phonicSpeech: 'র', imageAssetId: 'vocab-vehicles-train', imagePath: '/assets/vocab/vehicles/train.svg', alt: 'ঝিকঝিক রেলগাড়ি', color: '#3B82F6', colorDark: '#1D4ED8', tint: '#EEF2FF' },
  { id: 'bn-c-28', glyph: 'ল', group: 'consonant', word: 'লেবু', phonicLabel: 'ল ধ্বনি', phonicSpeech: 'ল', imageAssetId: 'vocab-fruits-orange', imagePath: '/assets/vocab/fruits/orange.svg', alt: 'রসালো লেবু', color: '#F97316', colorDark: '#C2410C', tint: '#FFF3E0' },
  { id: 'bn-c-29', glyph: 'শ', group: 'consonant', word: 'শসা', phonicLabel: 'শ ধ্বনি', phonicSpeech: 'শ', imageAssetId: 'vocab-vegetables-cucumber', imagePath: '/assets/vocab/vegetables/cucumber.svg', alt: 'টাটকা শসা', color: '#10B981', colorDark: '#047857', tint: '#EAFBF0' },
  { id: 'bn-c-30', glyph: 'ষ', group: 'consonant', word: 'ষাঁড়', phonicLabel: 'ষ ধ্বনি', phonicSpeech: 'ষ', imageAssetId: 'animal-cow', imagePath: '/assets/animals/cow.svg', alt: 'খামারের বন্ধু', color: '#64748B', colorDark: '#334155', tint: '#F1F5F9' },
  { id: 'bn-c-31', glyph: 'স', group: 'consonant', word: 'সিংহ', phonicLabel: 'স ধ্বনি', phonicSpeech: 'স', imageAssetId: 'animal-lion', imagePath: '/assets/animals/lion.svg', alt: 'বনের সিংহ', color: '#F59E0B', colorDark: '#B45309', tint: '#FFF6E5' },
  { id: 'bn-c-32', glyph: 'হ', group: 'consonant', word: 'হাতি', phonicLabel: 'হ ধ্বনি', phonicSpeech: 'হ', imageAssetId: 'animal-elephant', imagePath: '/assets/animals/elephant.svg', alt: 'শান্ত হাতি', color: '#64748B', colorDark: '#475569', tint: '#EBF2F7' },
  { id: 'bn-c-33', glyph: 'ড়', group: 'consonant', word: 'ঘোড়া', phonicLabel: 'ড় ধ্বনি', phonicSpeech: 'ড়', imageAssetId: 'animal-horse', imagePath: '/assets/animals/horse.svg', alt: 'দৌড়ানো ঘোড়া', color: '#9A633A', colorDark: '#6D4224', tint: '#FDF3E7' },
  { id: 'bn-c-34', glyph: 'ঢ়', group: 'consonant', word: 'গাড়', phonicLabel: 'ঢ় ধ্বনি', phonicSpeech: 'ঢ়', imageAssetId: 'vocab-vehicles-car', imagePath: '/assets/vocab/vehicles/car.svg', alt: 'লাল গাড়ি', color: '#EF4444', colorDark: '#B91C1C', tint: '#FFEFEF' },
  { id: 'bn-c-35', glyph: 'য়', group: 'consonant', word: 'ময়না', phonicLabel: 'য় ধ্বনি', phonicSpeech: 'য়', imageAssetId: 'animal-owl', imagePath: '/assets/animals/owl.svg', alt: 'মিষ্টি পাখি', color: '#8B5CF6', colorDark: '#6D28D9', tint: '#F3EEFF' },
  { id: 'bn-c-36', glyph: 'ৎ', group: 'consonant', word: 'উৎসব', phonicLabel: 'ৎ ধ্বনি', phonicSpeech: 'ৎ', imageAssetId: 'alphabet-en-q', imagePath: '/assets/alphabet/en/q.svg', alt: 'খুশির মুকুট', color: '#EAB308', colorDark: '#A16207', tint: '#FEFBE8' },
  { id: 'bn-c-37', glyph: 'ং', group: 'consonant', word: 'রংধনু', phonicLabel: 'ং ধ্বনি', phonicSpeech: 'ং', imageAssetId: 'alphabet-en-r', imagePath: '/assets/alphabet/en/r.svg', alt: 'আকাশের রংধনু', color: '#EC4899', colorDark: '#BE185D', tint: '#FDF2F8' },
  { id: 'bn-c-38', glyph: 'ঃ', group: 'consonant', word: 'দুঃখ নয়', phonicLabel: 'ঃ ধ্বনি', phonicSpeech: 'ঃ', imageAssetId: 'vocab-objects-ball', imagePath: '/assets/vocab/objects/ball.svg', alt: 'খেলার বল', color: '#3B82F6', colorDark: '#1D4ED8', tint: '#EFF6FF' },
  { id: 'bn-c-39', glyph: 'ঁ', group: 'consonant', word: 'চাঁদ', phonicLabel: 'ঁ ধ্বনি', phonicSpeech: 'ঁ', imageAssetId: 'alphabet-en-m', imagePath: '/assets/alphabet/en/m.svg', alt: 'রাতের চাঁদ', color: '#6366F1', colorDark: '#4338CA', tint: '#EEF0FF' },
];

export const BENGALI_LETTERS: LetterEntry[] = RAW_BENGALI_LETTERS.map((item) => {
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
      word: { speechText: `${glyph} দিয়ে ${word}`, speechRate: 0.88, speechPitch: 1.08 },
      phonic: { speechText: item.phonicSpeech.normalize('NFC'), speechRate: 0.82, speechPitch: 1.05 },
    },
  };
});
