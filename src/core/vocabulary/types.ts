import type { AudioReference } from '@/core/assets/manifest';

export interface VocabularyCategory {
  /** Stable identifier (e.g., "domestic", "wild", "birds"). */
  id: string;
  /** Localized display label. */
  label: string;
  /** Optional short localized description. */
  description?: string;
  /** Optional accent hex color for category chips. */
  color?: string;
}

export interface VocabularyItem {
  /** Stable item identifier (e.g., "dog", "lion", "apple"). */
  id: string;
  /** Category identifier matching a VocabularyCategory.id. */
  categoryId: string;
  /** Localized display name. */
  name: string;
  /** Short, age-appropriate localized description. */
  description?: string;
  /** Asset manifest id for the illustration image. */
  imageAssetId?: string;
  /** Local image path (SVG or WebP recommended). */
  imagePath: string;
  /** Accessible alternative text for the illustration. */
  imageAlt: string;
  /** Spoken pronunciation reference for the item's localized name. */
  audio: AudioReference;
  /** Optional secondary sound (e.g., animal call, vehicle horn, chime). */
  secondaryAudio?: AudioReference;
  /** True only when secondaryAudio is a verified authentic recording suitable for sound-matching quizzes. */
  secondaryAudioVerified?: boolean;
  /** Optional short display label for the secondary sound (e.g., "Woof! Woof!"). */
  secondarySoundLabel?: string;
  /** Primary card accent color. */
  color: string;
  /** Darker shade for tactile 3D button shadow. */
  darkColor: string;
  /** Soft pastel background tint. */
  tint: string;
  /** Optional extensible metadata (habitat, diet, season, etc.). */
  metadata?: Record<string, string | number | boolean>;
}

export interface VocabularyQuizPrompts {
  /** Spoken & text prompt for Listen & Identify (supports {{item}}). */
  listenPromptTemplate: string;
  /** Prompt for Match Image to Name. */
  matchNamePrompt: string;
  /** Prompt for Match Sound to Image (supports {{sound}}). */
  matchSoundPromptTemplate: string;
  /** Prompt for Recognition Quiz (supports {{item}}). */
  quizPromptTemplate: string;
  /** Positive reinforcement phrases. */
  successPhrases: AudioReference[];
  /** Gentle non-punishing retry phrases. */
  retryPhrases: AudioReference[];
}

export interface VocabularyPackData {
  categories: VocabularyCategory[];
  items: VocabularyItem[];
  quiz: VocabularyQuizPrompts;
}

export interface VocabularyModuleLabels {
  title: string;
  subtitle: string;
  viewModeLabel: string;
  allCategories: string;
  exploreMode: string;
  listenMode: string;
  matchNameMode: string;
  matchSoundMode: string;
  quizMode: string;
  sayName: string;
  hearSound: string;
  soundPreviewNote?: string;
  hearAgain: string;
  nextQuestion: string;
  tryAgain: string;
  greatJob: string;
  scoreLabel: string;
  matchNamePrompt: string;
  matchSoundPrompt: string;
  listenPrompt: string;
  quizPrompt: string;
}
