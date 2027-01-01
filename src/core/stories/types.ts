import type { AudioReference } from '@/core/assets/manifest';

export interface StoryVocabWord {
  id: string;
  label: string;
  audio: AudioReference;
  color?: string;
}

export interface StoryPage {
  id: string;
  text: string;
  imageAssetId?: string;
  imagePath: string;
  imageAlt: string;
  backgroundTint: string;
  narration: AudioReference;
  vocabulary: StoryVocabWord[];
}

export interface StoryBook {
  id: string;
  title: string;
  subtitle: string;
  coverAssetId?: string;
  coverPath: string;
  coverAlt: string;
  color: string;
  darkColor: string;
  tint: string;
  pages: StoryPage[];
}

export interface StoriesPackData {
  books: StoryBook[];
  finishedPhrase: AudioReference;
}

export interface StoriesModuleLabels {
  title: string;
  subtitle: string;
  libraryTitle: string;
  readStory: string;
  backToLibrary: string;
  previousPage: string;
  nextPage: string;
  finishStory: string;
  readAloud: string;
  replay: string;
  autoModeOn: string;
  manualModeOn: string;
  tapWordsLabel: string;
  pageCounter: string;
  storyCompleteTitle: string;
  storyCompleteDesc: string;
  readAgain: string;
  completedBadge: string;
}
