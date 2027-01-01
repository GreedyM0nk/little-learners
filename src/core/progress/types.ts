/**
 * Privacy-first local progress tracking interfaces.
 * Zero backend, zero accounts, zero analytics — persisted locally in IndexedDB.
 */

export type ProgressEventType =
  | 'module_opened'
  | 'item_viewed'
  | 'audio_played'
  | 'equation_solved'
  | 'quiz_attempt'
  | 'language_selected'
  | 'activity_completed';

export interface ProgressEvent {
  moduleId: string;
  languageCode: string;
  type: ProgressEventType;
  itemId?: string;
  timestamp: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface ModuleProgress {
  moduleId: string;
  languageCode: string;
  sessionsCount: number;
  itemsExplored: string[];
  quizAttempts: number;
  bestQuizScore: number;
  completedCount: number;
  lastVisitedAt: number | null;
}

export interface ProgressSnapshot {
  version: number;
  activeLanguage: string | null;
  lastVisitedModule: string | null;
  lastVisitedAt: number | null;
  modules: Record<string, ModuleProgress>;
  learnedVocabulary: string[];
  completedStories: string[];
  learnedLettersByLanguage: Record<string, string[]>;
  learnedVocabularyByLanguage: Record<string, string[]>;
  completedStoriesByLanguage: Record<string, string[]>;
  recentActivity: ProgressEvent[];
}

export interface ProgressTracker {
  recordEvent(event: Omit<ProgressEvent, 'timestamp'>): Promise<void>;
  getModuleProgress(moduleId: string, languageCode: string): Promise<ModuleProgress>;
  getAllProgress(): Promise<ModuleProgress[]>;
  getSnapshot(): Promise<ProgressSnapshot>;
  exportJson(): Promise<string>;
  clear(): Promise<void>;
}

export const PROGRESS_SCHEMA_VERSION = 2;

export function createEmptySnapshot(): ProgressSnapshot {
  return {
    version: PROGRESS_SCHEMA_VERSION,
    activeLanguage: 'en',
    lastVisitedModule: null,
    lastVisitedAt: null,
    modules: {},
    learnedVocabulary: [],
    completedStories: [],
    learnedLettersByLanguage: {},
    learnedVocabularyByLanguage: {},
    completedStoriesByLanguage: {},
    recentActivity: [],
  };
}

export class NoopProgressTracker implements ProgressTracker {
  async recordEvent(_event: Omit<ProgressEvent, 'timestamp'>): Promise<void> {}

  async getModuleProgress(moduleId: string, languageCode: string): Promise<ModuleProgress> {
    return {
      moduleId,
      languageCode,
      sessionsCount: 0,
      itemsExplored: [],
      quizAttempts: 0,
      bestQuizScore: 0,
      completedCount: 0,
      lastVisitedAt: null,
    };
  }

  async getAllProgress(): Promise<ModuleProgress[]> {
    return [];
  }

  async getSnapshot(): Promise<ProgressSnapshot> {
    return createEmptySnapshot();
  }

  async exportJson(): Promise<string> {
    return JSON.stringify(createEmptySnapshot(), null, 2);
  }

  async clear(): Promise<void> {}
}

export { IndexedDbProgressTracker, migrateProgressSnapshot, progressTracker } from './indexedDbTracker';
