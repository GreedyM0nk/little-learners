import type { LanguagePack, LetterEntry } from '../../types';

interface RawEnglishLetter {
  letter: string;
  word: string;
  phonicLabel: string;
  phonicSpeech: string;
  color: string;
  colorDark: string;
  tint: string;
  alt: string;
}

const RAW_ENGLISH_LETTERS: RawEnglishLetter[] = [
  { letter: 'A', word: 'Apple', phonicLabel: '/æ/ — ah', phonicSpeech: 'ah, ah, apple', color: '#FF6B6B', colorDark: '#D94343', tint: '#FFF0F0', alt: 'A smiling red apple with a green leaf' },
  { letter: 'B', word: 'Bear', phonicLabel: '/b/ — buh', phonicSpeech: 'buh, buh, bear', color: '#A97155', colorDark: '#7D4E38', tint: '#FAF2EC', alt: 'A friendly brown teddy bear' },
  { letter: 'C', word: 'Cat', phonicLabel: '/k/ — kuh', phonicSpeech: 'kuh, kuh, cat', color: '#FF9F1C', colorDark: '#D17800', tint: '#FFF5E6', alt: 'A cheerful orange cat with whiskers' },
  { letter: 'D', word: 'Duck', phonicLabel: '/d/ — duh', phonicSpeech: 'duh, duh, duck', color: '#F4C430', colorDark: '#C4960C', tint: '#FFFBE6', alt: 'A bright yellow rubber duck' },
  { letter: 'E', word: 'Elephant', phonicLabel: '/ɛ/ — eh', phonicSpeech: 'eh, eh, elephant', color: '#7D98B3', colorDark: '#55708A', tint: '#EEF4F9', alt: 'A gentle blue-gray elephant with big ears' },
  { letter: 'F', word: 'Fish', phonicLabel: '/f/ — fuh', phonicSpeech: 'fuh, fuh, fish', color: '#2EC4B6', colorDark: '#169185', tint: '#E9FAF8', alt: 'A colorful swimming fish with bubbles' },
  { letter: 'G', word: 'Grapes', phonicLabel: '/ɡ/ — guh', phonicSpeech: 'guh, guh, grapes', color: '#8B7CFF', colorDark: '#5D4ED1', tint: '#F2F0FF', alt: 'A bunch of shiny purple grapes' },
  { letter: 'H', word: 'House', phonicLabel: '/h/ — huh', phonicSpeech: 'huh, huh, house', color: '#FF7E67', colorDark: '#D4543E', tint: '#FFF1EE', alt: 'A cozy little house with a red roof' },
  { letter: 'I', word: 'Ice cream', phonicLabel: '/aɪ/ — eye', phonicSpeech: 'eye, ice cream', color: '#FF85B3', colorDark: '#D45285', tint: '#FFF0F6', alt: 'A yummy pink ice cream cone' },
  { letter: 'J', word: 'Jellyfish', phonicLabel: '/dʒ/ — juh', phonicSpeech: 'juh, juh, jellyfish', color: '#9D6BFF', colorDark: '#7340D9', tint: '#F4EFFF', alt: 'A happy jellyfish floating in the sea' },
  { letter: 'K', word: 'Kite', phonicLabel: '/k/ — kuh', phonicSpeech: 'kuh, kuh, kite', color: '#3B9EFF', colorDark: '#1A75CC', tint: '#EBF5FF', alt: 'A diamond kite flying with bows' },
  { letter: 'L', word: 'Lion', phonicLabel: '/l/ — luh', phonicSpeech: 'luh, luh, lion', color: '#F59E0B', colorDark: '#B87200', tint: '#FFF6E5', alt: 'A friendly smiling lion with a fluffy mane' },
  { letter: 'M', word: 'Moon', phonicLabel: '/m/ — muh', phonicSpeech: 'muh, muh, moon', color: '#6366F1', colorDark: '#4338CA', tint: '#EEF0FF', alt: 'A glowing crescent moon and tiny stars' },
  { letter: 'N', word: 'Nest', phonicLabel: '/n/ — nuh', phonicSpeech: 'nuh, nuh, nest', color: '#B07D56', colorDark: '#7F5536', tint: '#F8F2EC', alt: 'A cozy bird nest with three blue eggs' },
  { letter: 'O', word: 'Orange', phonicLabel: '/ɒ/ — ah', phonicSpeech: 'oh, ah, orange', color: '#FB8500', colorDark: '#C96600', tint: '#FFF4E6', alt: 'A round juicy orange with a green leaf' },
  { letter: 'P', word: 'Penguin', phonicLabel: '/p/ — puh', phonicSpeech: 'puh, puh, penguin', color: '#475569', colorDark: '#293548', tint: '#F1F5F9', alt: 'A cute penguin with an orange beak' },
  { letter: 'Q', word: 'Queen', phonicLabel: '/kw/ — kwuh', phonicSpeech: 'kwuh, kwuh, queen', color: '#EAB308', colorDark: '#A87D00', tint: '#FEFBE8', alt: 'A sparkling golden crown with colorful gems' },
  { letter: 'R', word: 'Rainbow', phonicLabel: '/r/ — ruh', phonicSpeech: 'ruh, ruh, rainbow', color: '#EC4899', colorDark: '#BE185D', tint: '#FDF2F8', alt: 'A bright rainbow arching between fluffy clouds' },
  { letter: 'S', word: 'Sun', phonicLabel: '/s/ — suh', phonicSpeech: 'suh, suh, sun', color: '#F59E0B', colorDark: '#C27400', tint: '#FFF9E6', alt: 'A cheerful shining yellow sun' },
  { letter: 'T', word: 'Turtle', phonicLabel: '/t/ — tuh', phonicSpeech: 'tuh, tuh, turtle', color: '#22C55E', colorDark: '#15803D', tint: '#ECFCF2', alt: 'A gentle green turtle with a spotted shell' },
  { letter: 'U', word: 'Umbrella', phonicLabel: '/ʌ/ — uh', phonicSpeech: 'uh, uh, umbrella', color: '#06B6D4', colorDark: '#0E7490', tint: '#ECFAFD', alt: 'A colorful striped umbrella' },
  { letter: 'V', word: 'Violin', phonicLabel: '/v/ — vuh', phonicSpeech: 'vuh, vuh, violin', color: '#D97706', colorDark: '#9A4E00', tint: '#FFF6E8', alt: 'A warm wooden violin with musical notes' },
  { letter: 'W', word: 'Whale', phonicLabel: '/w/ — wuh', phonicSpeech: 'wuh, wuh, whale', color: '#0EA5E9', colorDark: '#0369A1', tint: '#EBF8FF', alt: 'A smiling blue whale spouting water' },
  { letter: 'X', word: 'Xylophone', phonicLabel: '/z/ — zzz', phonicSpeech: 'eks, zzz, xylophone', color: '#F43F5E', colorDark: '#BE123C', tint: '#FFF1F3', alt: 'A rainbow xylophone with toy mallets' },
  { letter: 'Y', word: 'Yoyo', phonicLabel: '/j/ — yuh', phonicSpeech: 'yuh, yuh, yo-yo', color: '#10B981', colorDark: '#047857', tint: '#ECFDF5', alt: 'A playful spinning yo-yo on a string' },
  { letter: 'Z', word: 'Zebra', phonicLabel: '/z/ — zzz', phonicSpeech: 'zzz, zzz, zebra', color: '#64748B', colorDark: '#334155', tint: '#F1F5F9', alt: 'A cheerful striped zebra' },
];

const ENGLISH_LETTERS: LetterEntry[] = RAW_ENGLISH_LETTERS.map((item) => {
  const id = item.letter.toLowerCase();
  return {
    id,
    displayPrimary: item.letter,
    displaySecondary: id,
    word: item.word,
    phonicLabel: item.phonicLabel,
    color: item.color,
    colorDark: item.colorDark,
    tint: item.tint,
    imageAssetId: `alphabet-en-${id}`,
    imagePath: `/assets/alphabet/en/${id}.svg`,
    imageAlt: item.alt,
    audio: {
      letter: {
        speechText: item.letter,
        speechRate: 0.85,
        speechPitch: 1.1,
      },
      word: {
        speechText: `${item.letter} is for ${item.word}`,
        speechRate: 0.9,
        speechPitch: 1.1,
      },
      phonic: {
        speechText: item.phonicSpeech,
        speechRate: 0.82,
        speechPitch: 1.05,
      },
    },
  };
});

const NUMBER_WORDS: Record<number, string> = {
  0: 'zero',
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  11: 'eleven',
  12: 'twelve',
  13: 'thirteen',
  14: 'fourteen',
  15: 'fifteen',
  16: 'sixteen',
  17: 'seventeen',
  18: 'eighteen',
  19: 'nineteen',
  20: 'twenty',
};

const calculatorNumbers = Object.fromEntries(
  Object.entries(NUMBER_WORDS).map(([num, word]) => [
    Number(num),
    {
      speechText: word,
      speechRate: 0.92,
      speechPitch: 1.12,
    },
  ])
);

export const englishLanguagePack: LanguagePack = {
  code: 'en',
  locale: 'en-US',
  nativeName: 'English',
  script: {
    direction: 'ltr',
    hasCase: true,
    scriptName: 'Latin Alphabet',
    gridColumns: {
      base: 3,
      sm: 4,
      md: 5,
      lg: 6,
    },
  },
  translations: {
    app: {
      title: 'Little Learners',
      tagline: 'Play, listen, and grow!',
      home: 'Home',
      settings: 'Parent Settings',
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
      back: 'Back',
      tapToStartAudio: 'Tap any button to hear friendly sounds!',
      offlineReady: 'Ready offline',
      noAdsBadge: 'No ads · 100% private',
    },
    home: {
      greeting: 'Hi, Friend!',
      chooseActivity: 'Pick something fun to play',
      playNow: 'Let’s Play',
    },
    modules: {
      alphabet: {
        title: 'ABC Alphabet',
        shortTitle: 'ABC',
        description: 'Tap colorful letters, listen to sounds, and meet friendly pictures!',
      },
      calculator: {
        title: 'Talking Calculator',
        shortTitle: '123',
        description: 'Count, add, and subtract with big colorful buttons that talk!',
      },
    },
    alphabet: {
      gridMode: 'Grid',
      cardMode: 'Card',
      previous: 'Previous',
      next: 'Next',
      listenLetter: 'Letter',
      listenWord: 'Word',
      listenPhonic: 'Sound',
      letterCount: '{{count}} letters',
      allLetters: 'All Letters',
      playAll: 'Hear All',
    },
    calculator: {
      title: 'Talking Calculator',
      clear: 'Clear',
      equals: 'Equals',
      plus: 'Plus',
      minus: 'Minus',
      negativeHint: 'Oops! Try a smaller number so we stay at zero or more.',
      maxHint: 'Whoa, big number! Let’s keep it simple.',
      countingLabel: 'Let’s count together',
      emptyPrompt: 'Tap a number!',
      sayResult: 'Say answer',
    },
    settings: {
      title: 'Parent Settings',
      subtitle: 'Customize sounds, difficulty, and look for your little learner.',
      soundSection: 'Audio & Voice',
      volume: 'Master Volume',
      voiceLabel: 'Spoken Voice',
      voiceDesc: 'Read letters, words, numbers, and answers aloud.',
      sfxLabel: 'Playful Sound Effects',
      sfxDesc: 'Gentle chimes and pops when tapping buttons.',
      testSound: 'Test Sound',
      learningSection: 'Learning Options',
      difficulty: 'Difficulty Mode',
      toddlerMode: 'Toddler (Ages 2–3)',
      toddlerDesc: 'Numbers 0–10, prevents negative results, extra visual support.',
      explorerMode: 'Explorer (Ages 4–5)',
      explorerDesc: 'Allows bigger sums up to 20 and signed subtraction.',
      showCounting: 'Show Counting Objects',
      showCountingDesc: 'Display friendly stars/shapes matching the calculator result.',
      showBothCases: 'Show Both Letter Cases',
      showBothCasesDesc: 'Show uppercase and lowercase letters together when supported.',
      appearanceSection: 'Language & Look',
      language: 'Language Pack',
      theme: 'Color Theme',
      themes: {
        sunny: 'Sunny',
        sky: 'Sky',
        meadow: 'Meadow',
      },
      privacySection: 'Privacy & Offline',
      privacyText:
        'Little Learners stores preferences only on this device. No account, no ads, no tracking, and no external API calls.',
      offlineStatus: 'Offline app ready after first load.',
      reset: 'Reset Defaults',
      resetDone: 'Settings reset!',
    },
  },
  alphabet: {
    letters: ENGLISH_LETTERS,
  },
  calculator: {
    numbers: calculatorNumbers,
    operators: {
      add: { speechText: 'plus', speechRate: 0.92, speechPitch: 1.08 },
      subtract: { speechText: 'minus', speechRate: 0.92, speechPitch: 1.05 },
      equals: { speechText: 'equals', speechRate: 0.92, speechPitch: 1.1 },
      clear: { speechText: 'clear', speechRate: 0.92, speechPitch: 1.05 },
    },
    messages: {
      resultPrefix: 'equals',
      negativeBlocked: {
        speechText: 'Oops! Try a smaller number.',
        speechRate: 0.9,
        speechPitch: 1.12,
      },
      maxExceeded: {
        speechText: 'That number is really big! Try a smaller one.',
        speechRate: 0.9,
        speechPitch: 1.12,
      },
      cleared: {
        speechText: 'All clear!',
        speechRate: 0.95,
        speechPitch: 1.15,
      },
    },
    countingSymbols: [
      { id: 'star', label: 'stars', color: '#FF9F1C' },
      { id: 'heart', label: 'hearts', color: '#FF6B6B' },
      { id: 'circle', label: 'bubbles', color: '#2EC4B6' },
      { id: 'flower', label: 'flowers', color: '#8B7CFF' },
    ],
  },
};
