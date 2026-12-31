/**
 * Future-ready progress tracking interfaces.
 * Version 1 ships with a privacy-safe NoopProgressTracker and zero backend calls.
 * Later versions can swap in an IndexedDB or opted-in cloud implementation
 * without modifying learning modules.
 */

export type ProgressEventType =
  | 'module_opened'
  | 'item_viewed'
  | 'audio_played'
  | 'equation_solved'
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
  lastVisitedAt: number | null;
}

export interface ProgressTracker {
  recordEvent(event: Omit<ProgressEvent, 'timestamp'>): Promise<void>;
  getModuleProgress(moduleId: string, languageCode: string): Promise<ModuleProgress>;
  getAllProgress(): Promise<ModuleProgress[]>;
  clear(): Promise<void>;
}

export class NoopProgressTracker implements ProgressTracker {
  async recordEvent(_event: Omit<ProgressEvent, 'timestamp'>): Promise<void> {
    // Intentionally empty in v1: no backend, no personal data tracking.
  }

  async getModuleProgress(moduleId: string, languageCode: string): Promise<ModuleProgress> {
    return {
      moduleId,
      languageCode,
      sessionsCount: 0,
      itemsExplored: [],
      lastVisitedAt: null,
    };
  }

  async getAllProgress(): Promise<ModuleProgress[]> {
    return [];
  }

  async clear(): Promise<void> {
    // Intentionally empty in v1.
  }
}

export const progressTracker: ProgressTracker = new NoopProgressTracker();
