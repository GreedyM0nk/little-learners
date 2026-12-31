import type { AudioReference } from '@/core/assets/manifest';

export type TextDirection = 'ltr' | 'rtl';

export interface ScriptLayoutConfig {
  /** Text direction for rendering UI and letter grids. */
  direction: TextDirection;
  /** Whether the script distinguishes uppercase and lowercase letters (false for Arabic, Hindi, Bengali, Japanese, etc.). */
  hasCase: boolean;
  /** Preferred CSS font-family stack for glyphs in this script. */
  fontFamily?: string;
  /** Responsive grid column suggestions so scripts of different lengths look balanced. */
  gridColumns?: {
    base: number;
    sm: number;
    md: number;
    lg: number;
  };
  /** Optional extra label describing script layout (e.g., "Latin Alphabet", "Devanagari"). */
  scriptName: string;
}

export interface LetterAudioSet {
  letter: AudioReference;
  word: AudioReference;
  phonic: AudioReference;
}

export interface LetterEntry {
  /** Unique identifier within the language pack (e.g., "a", "alif", "ka"). */
  id: string;
  /** Primary display glyph (uppercase for cased scripts). */
  displayPrimary: string;
  /** Optional secondary glyph (lowercase for cased scripts). */
  displaySecondary?: string;
  /** Optional transliteration or romanization hint for multi-language learners. */
  transliteration?: string;
  /** Friendly example word starting with or featuring this letter. */
  word: string;
  /** Short phonetic hint displayed in flashcard mode (e.g., "/æ/ — ah"). */
  phonicLabel: string;
  /** Friendly accent color for the card/tile. */
  color: string;
  /** Darker shade for tactile 3D button shadow. */
  colorDark: string;
  /** Soft pastel background for flashcard illustration frame. */
  tint: string;
  /** Asset manifest id for the illustration image. */
  imageAssetId: string;
  /** Fallback local image path. */
  imagePath: string;
  /** Accessible description of the illustration. */
  imageAlt: string;
  /** Audio references (local file + offline speech fallback). */
  audio: LetterAudioSet;
}

export interface AlphabetPackData {
  letters: LetterEntry[];
  quiz?: {
    /** Speech & text prompt template with `{{letter}}` placeholder (e.g., "Find the letter {{letter}}"). */
    promptTemplate: string;
    /** Encouraging spoken phrases shown/read when the child picks the right letter. */
    successPhrases: AudioReference[];
    /** Gentle spoken phrases shown/read when the child needs another try. */
    retryPhrases: AudioReference[];
  };
}

export type CountingSymbolCategory = 'fruit' | 'toy' | 'shape' | 'nature' | 'animal';

export interface CountingSymbolDefinition {
  id: string;
  /** Plural label (e.g., "apples"). */
  label: string;
  /** Singular label (e.g., "apple"). */
  singularLabel?: string;
  color: string;
  /** Optional category for future grouping/filtering (fruits, balls, stars, animals). */
  category?: CountingSymbolCategory;
}

export interface CalculatorSpeechPack {
  numbers: Record<number, AudioReference>;
  operators: {
    add: AudioReference;
    subtract: AudioReference;
    equals: AudioReference;
    clear: AudioReference;
    backspace?: AudioReference;
  };
  messages: {
    resultPrefix: string;
    negativeBlocked: AudioReference;
    maxExceeded: AudioReference;
    cleared: AudioReference;
  };
  /** Configurable object sets used for visual counting in the calculator. */
  countingSymbols: CountingSymbolDefinition[];
}

export interface LanguageTranslations {
  app: {
    title: string;
    tagline: string;
    home: string;
    settings: string;
    soundOn: string;
    soundOff: string;
    back: string;
    tapToStartAudio: string;
    offlineReady: string;
    onlineLabel: string;
    noAdsBadge: string;
    activitiesNavLabel: string;
    loadingModule: string;
  };
  home: {
    greeting: string;
    chooseActivity: string;
    playNow: string;
  };
  modules: {
    alphabet: {
      title: string;
      shortTitle: string;
      description: string;
    };
    calculator: {
      title: string;
      shortTitle: string;
      description: string;
    };
  };
  alphabet: {
    viewModeLabel: string;
    gridMode: string;
    cardMode: string;
    quizMode: string;
    previous: string;
    next: string;
    listenLetter: string;
    listenWord: string;
    listenPhonic: string;
    replay: string;
    letterCount: string;
    allLetters: string;
    playAll: string;
    autoAdvancePlaying: string;
    autoAdvancePaused: string;
    quiz: {
      title: string;
      prompt: string;
      hearAgain: string;
      nextQuestion: string;
      tryAgain: string;
      greatJob: string;
      scoreLabel: string;
      difficultyLabel: string;
      beginner: string;
      intermediate: string;
      advanced: string;
      choicesCount: string;
      showHint: string;
    };
  };
  calculator: {
    title: string;
    modeLabel: string;
    learningMode: string;
    visualMode: string;
    safeBadge: string;
    explorerBadge: string;
    clear: string;
    backspace: string;
    equals: string;
    plus: string;
    minus: string;
    negativeHint: string;
    maxHint: string;
    visualMaxHint: string;
    countingLabel: string;
    chooseObject: string;
    emptyPrompt: string;
    visualPrompt: string;
    sayResult: string;
    takeAwayLabel: string;
    equalsCountLabel: string;
    quickExamples: string;
  };
  settings: {
    title: string;
    subtitle: string;
    soundSection: string;
    volume: string;
    speechVolume: string;
    sfxVolume: string;
    voiceLabel: string;
    voiceDesc: string;
    sfxLabel: string;
    sfxDesc: string;
    testSound: string;
    learningSection: string;
    difficulty: string;
    toddlerMode: string;
    toddlerDesc: string;
    explorerMode: string;
    explorerDesc: string;
    quizDifficulty: string;
    quizDifficultyDesc: string;
    quizBeginner: string;
    quizBeginnerDesc: string;
    quizIntermediate: string;
    quizIntermediateDesc: string;
    quizAdvanced: string;
    quizAdvancedDesc: string;
    autoPronounce: string;
    autoPronounceDesc: string;
    autoAdvance: string;
    autoAdvanceDesc: string;
    showCounting: string;
    showCountingDesc: string;
    visualCountingMode: string;
    visualCountingModeDesc: string;
    showBothCases: string;
    showBothCasesDesc: string;
    reducedMotion: string;
    reducedMotionDesc: string;
    appearanceSection: string;
    language: string;
    theme: string;
    themes: {
      sunny: string;
      sky: string;
      meadow: string;
    };
    privacySection: string;
    privacyText: string;
    offlineStatus: string;
    reset: string;
    resetDone: string;
  };
}

export interface LanguagePack {
  /** Short language code (e.g., "en", "es", "ar", "hi", "bn"). */
  code: string;
  /** BCP-47 locale for SpeechSynthesis and formatting (e.g., "en-US"). */
  locale: string;
  /** Native display name shown in the language selector. */
  nativeName: string;
  /** Script layout rules so UI adapts to RTL, non-cased, or longer alphabets. */
  script: ScriptLayoutConfig;
  /** UI translation strings for i18next. */
  translations: LanguageTranslations;
  /** Alphabet letters, words, phonics, images, quiz prompts, and audio references. */
  alphabet: AlphabetPackData;
  /** Spoken number/operator definitions and counting objects for the talking calculator. */
  calculator: CalculatorSpeechPack;
}
