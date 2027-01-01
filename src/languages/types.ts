import type { AudioReference } from '@/core/assets/manifest';
import type { VocabularyModuleLabels, VocabularyPackData } from '@/core/vocabulary/types';
import type { StoriesModuleLabels, StoriesPackData } from '@/core/stories/types';

export type TextDirection = 'ltr' | 'rtl';

export interface ScriptLayoutConfig {
  /** Text direction for rendering UI and letter grids. */
  direction: TextDirection;
  /** Whether the script distinguishes uppercase and lowercase letters (false for Arabic, Hindi, Bengali, Japanese, etc.). */
  hasCase: boolean;
  /** Preferred CSS font-family stack for glyphs in this script. */
  fontFamily?: string;
  /** Optional localized digits 0–9 (e.g., Bengali ['০','১',...], Devanagari ['०','१',...]). Defaults to ASCII 0–9. */
  numerals?: readonly string[];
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

export type LetterGroup = 'vowel' | 'consonant' | 'conjunct' | 'other';

export interface LetterEntry {
  /** Unique identifier within the language pack (e.g., "a", "alif", "ka"). */
  id: string;
  /** Primary display glyph (uppercase for cased scripts). */
  displayPrimary: string;
  /** Optional secondary glyph (lowercase for cased scripts). */
  displaySecondary?: string;
  /** Optional script group (vowel / consonant / conjunct) for filtering & future advanced script concepts. */
  group?: LetterGroup;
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

export interface QuizAudioConfig {
  /** Speech & text prompt template with placeholder (e.g., "Find the letter {{letter}}"). */
  promptTemplate: string;
  /** Encouraging spoken phrases shown/read when the child answers correctly. */
  successPhrases: AudioReference[];
  /** Gentle spoken phrases shown/read when the child needs another try. */
  retryPhrases: AudioReference[];
}

export interface AlphabetPackData {
  letters: LetterEntry[];
  quiz?: QuizAudioConfig;
}

export interface ColorAssociatedObject {
  id: string;
  label: string;
  /** Optional icon hint key rendered via simple inline icons so color is never the sole cue. */
  icon: 'apple' | 'truck' | 'whale' | 'sky' | 'leaf' | 'frog' | 'sun' | 'banana' | 'orange' | 'carrot' | 'grapes' | 'plum' | 'flower' | 'flamingo' | 'cat' | 'night' | 'cloud' | 'milk' | 'bear' | 'cookie';
  audio?: AudioReference;
}

export interface ColorEntry {
  id: string;
  name: string;
  hex: string;
  darkHex: string;
  /** Soft pastel background tint for cards. */
  tint: string;
  /** High-contrast foreground color for text/icons placed directly on `hex`. */
  contrastText: string;
  /** Subtle border hex (especially helpful for White / Black). */
  borderHex?: string;
  /** Non-color pattern hint so color is never the sole distinguishing feature. */
  patternHint: 'dots' | 'stripes' | 'waves' | 'stars' | 'rings' | 'diamonds' | 'hearts' | 'grid' | 'clouds' | 'zigzag';
  objects: ColorAssociatedObject[];
  audio: AudioReference;
  matchPrompt?: AudioReference;
}

export interface ColorsPackData {
  items: ColorEntry[];
  quiz: QuizAudioConfig;
  matchPromptTemplate: string;
}

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'rectangle'
  | 'oval'
  | 'star'
  | 'heart'
  | 'diamond';

export interface ShapeObjectAssociation {
  id: string;
  label: string;
}

export interface ShapeEntry {
  id: ShapeKind;
  name: string;
  /** Friendly description of sides/shape (e.g., "Round with no corners"). */
  hint: string;
  sides: number;
  color: string;
  darkColor: string;
  tint: string;
  objects: ShapeObjectAssociation[];
  audio: AudioReference;
}

export interface ShapesPackData {
  items: ShapeEntry[];
  quiz: QuizAudioConfig;
  matchPromptTemplate: string;
}

export interface NumberEntry {
  value: number;
  word: string;
  color: string;
  darkColor: string;
  tint: string;
  audio: AudioReference;
}

export interface NumbersPackData {
  items: NumberEntry[];
  countingPromptTemplate: string;
  recognitionPromptTemplate: string;
  sequencePromptTemplate: string;
  successPhrases: AudioReference[];
  retryPhrases: AudioReference[];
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
  /** Configurable object sets used for visual counting in the calculator & numbers modules. */
  countingSymbols: CountingSymbolDefinition[];
}

export interface LanguageTranslations {
  app: {
    title: string;
    subtitle: string;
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
    learnNavLabel: string;
    storiesNavLabel: string;
    parentNavLabel: string;
    lockParentLabel: string;
    languageSelectorLabel: string;
    voiceUnavailableHint: string;
  };
  home: {
    greeting: string;
    chooseActivity: string;
    playNow: string;
    openLearn: string;
    openLearnDesc: string;
    openStories: string;
    openStoriesDesc: string;
    favoritesHeading: string;
    seeAllModules: string;
  };
  learn: {
    title: string;
    subtitle: string;
    coreHeading: string;
    worldHeading: string;
    emptyMessage: string;
  };
  modules: {
    alphabet: {
      title: string;
      shortTitle: string;
      description: string;
    };
    numbers: {
      title: string;
      shortTitle: string;
      description: string;
    };
    calculator: {
      title: string;
      shortTitle: string;
      description: string;
    };
    colors: {
      title: string;
      shortTitle: string;
      description: string;
    };
    shapes: {
      title: string;
      shortTitle: string;
      description: string;
    };
    animals: {
      title: string;
      shortTitle: string;
      description: string;
    };
    fruits: {
      title: string;
      shortTitle: string;
      description: string;
    };
    vegetables: {
      title: string;
      shortTitle: string;
      description: string;
    };
    vehicles: {
      title: string;
      shortTitle: string;
      description: string;
    };
    objects: {
      title: string;
      shortTitle: string;
      description: string;
    };
    stories: {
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
    groupFilterLabel: string;
    allGroupsLabel: string;
    vowelsLabel: string;
    consonantsLabel: string;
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
  colors: {
    title: string;
    subtitle: string;
    viewModeLabel: string;
    exploreMode: string;
    quizMode: string;
    matchMode: string;
    tapToHear: string;
    objectsHeading: string;
    quizPrompt: string;
    matchPrompt: string;
    hearAgain: string;
    nextQuestion: string;
    tryAgain: string;
    greatJob: string;
    scoreLabel: string;
  };
  shapes: {
    title: string;
    subtitle: string;
    viewModeLabel: string;
    exploreMode: string;
    quizMode: string;
    matchMode: string;
    tapToHear: string;
    sidesLabel: string;
    noCornersLabel: string;
    objectsHeading: string;
    quizPrompt: string;
    matchPrompt: string;
    hearAgain: string;
    nextQuestion: string;
    tryAgain: string;
    greatJob: string;
    scoreLabel: string;
  };
  numbers: {
    title: string;
    subtitle: string;
    viewModeLabel: string;
    exploreMode: string;
    countMode: string;
    recognizeMode: string;
    sequenceMode: string;
    tapToHear: string;
    countPrompt: string;
    recognizePrompt: string;
    sequencePrompt: string;
    hearAgain: string;
    nextQuestion: string;
    tryAgain: string;
    greatJob: string;
    scoreLabel: string;
  };
  animals: VocabularyModuleLabels;
  fruits: VocabularyModuleLabels;
  vegetables: VocabularyModuleLabels;
  vehicles: VocabularyModuleLabels;
  objects: VocabularyModuleLabels;
  stories: StoriesModuleLabels;
  dashboard: {
    title: string;
    subtitle: string;
    openSettings: string;
    openDashboard: string;
    gateTitle: string;
    gateDesc: string;
    gatePrompt: string;
    gateSubmit: string;
    gateError: string;
    sessionsLabel: string;
    completedLabel: string;
    vocabLabel: string;
    storiesLabel: string;
    modulesHeading: string;
    moduleSessions: string;
    moduleExplored: string;
    moduleBestScore: string;
    recentHeading: string;
    noActivity: string;
    exportBtn: string;
    exportDone: string;
    resetBtn: string;
    confirmResetBtn: string;
    resetDone: string;
    activeLanguageLabel: string;
    languageBreakdownHeading: string;
    lettersLabel: string;
    quizAttemptsLabel: string;
    manageLanguagesBtn: string;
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
    modulesSection: string;
    modulesSectionDesc: string;
    countingObjectLabel: string;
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
    hapticsTitle: string;
    hapticsDesc: string;
    appearanceSection: string;
    language: string;
    enabledLanguagesTitle: string;
    enabledLanguagesDesc: string;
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
    confirmReset: string;
    resetDone: string;
    parentLockedHint: string;
  };
}

export type LanguageReviewStatus = 'reviewed' | 'draft-unreviewed';

export interface LanguageMetadata {
  code: string;
  locale: string;
  nativeName: string;
  scriptName: string;
  direction: TextDirection;
  hasCase: boolean;
  reviewStatus: LanguageReviewStatus;
}

export interface LanguagePack {
  /** Short language code (e.g., "en", "es", "ar", "hi", "bn"). */
  code: string;
  /** BCP-47 locale for SpeechSynthesis and formatting (e.g., "en-US"). */
  locale: string;
  /** Native display name shown in the language selector. */
  nativeName: string;
  /** Documentation status for native-speaker review (never displayed in child UI). */
  reviewStatus?: LanguageReviewStatus;
  /** Script layout rules so UI adapts to RTL, non-cased, localized numerals, or longer alphabets. */
  script: ScriptLayoutConfig;
  /** UI translation strings for i18next. */
  translations: LanguageTranslations;
  /** Alphabet letters, words, phonics, images, quiz prompts, and audio references. */
  alphabet: AlphabetPackData;
  /** Colors module items, familiar objects, quiz & matching prompts. */
  colors: ColorsPackData;
  /** Shapes module items, real-world associations, quiz & matching prompts. */
  shapes: ShapesPackData;
  /** Numbers module items (0–20), prompts, and encouragement phrases. */
  numbers: NumbersPackData;
  /** Animals vocabulary category powered by the generic VocabularyModuleView. */
  animals: VocabularyPackData;
  fruits: VocabularyPackData;
  vegetables: VocabularyPackData;
  vehicles: VocabularyPackData;
  objects: VocabularyPackData;
  stories: StoriesPackData;
  /** Spoken number/operator definitions and counting objects for the talking calculator. */
  calculator: CalculatorSpeechPack;
}
