import {
  PROGRESS_SCHEMA_VERSION,
  createEmptySnapshot,
  type ModuleProgress,
  type ProgressEvent,
  type ProgressSnapshot,
  type ProgressTracker,
} from './types';
import { createProgressStorage, type ProgressStorage } from '@/core/platform/progressStorage';

const MAX_RECENT_ACTIVITY = 60;

function cloneSnapshot(snapshot: ProgressSnapshot): ProgressSnapshot {
  return JSON.parse(JSON.stringify(snapshot)) as ProgressSnapshot;
}

function pushUnique(map: Record<string, string[]>, lang: string, value: string): void {
  const existing = map[lang] ?? [];
  if (!existing.includes(value)) {
    map[lang] = [...existing, value];
  } else {
    map[lang] = existing;
  }
}

/**
 * Migrates Phase 4 (v1) progress snapshots safely to v2 per-language schema
 * without erasing any previously recorded sessions, vocabulary, or stories.
 */
export function migrateProgressSnapshot(raw: unknown): ProgressSnapshot {
  const empty = createEmptySnapshot();
  if (!raw || typeof raw !== 'object') return empty;
  const input = raw as Partial<ProgressSnapshot>;

  const next: ProgressSnapshot = {
    version: PROGRESS_SCHEMA_VERSION,
    activeLanguage: typeof input.activeLanguage === 'string' ? input.activeLanguage : 'en',
    lastVisitedModule: input.lastVisitedModule ?? null,
    lastVisitedAt: typeof input.lastVisitedAt === 'number' ? input.lastVisitedAt : null,
    modules:
      input.modules && typeof input.modules === 'object'
        ? (JSON.parse(JSON.stringify(input.modules)) as Record<string, ModuleProgress>)
        : {},
    learnedVocabulary: Array.isArray(input.learnedVocabulary) ? [...input.learnedVocabulary] : [],
    completedStories: Array.isArray(input.completedStories) ? [...input.completedStories] : [],
    learnedLettersByLanguage:
      input.learnedLettersByLanguage && typeof input.learnedLettersByLanguage === 'object'
        ? (JSON.parse(JSON.stringify(input.learnedLettersByLanguage)) as Record<string, string[]>)
        : {},
    learnedVocabularyByLanguage:
      input.learnedVocabularyByLanguage && typeof input.learnedVocabularyByLanguage === 'object'
        ? (JSON.parse(JSON.stringify(input.learnedVocabularyByLanguage)) as Record<string, string[]>)
        : {},
    completedStoriesByLanguage:
      input.completedStoriesByLanguage && typeof input.completedStoriesByLanguage === 'object'
        ? (JSON.parse(JSON.stringify(input.completedStoriesByLanguage)) as Record<string, string[]>)
        : {},
    recentActivity: Array.isArray(input.recentActivity) ? [...input.recentActivity] : [],
  };

  // Backfill v1 module entries into per-language maps if absent.
  for (const entry of Object.values(next.modules)) {
    const lang = entry.languageCode || 'en';
    for (const itemId of entry.itemsExplored ?? []) {
      if (entry.moduleId === 'alphabet') {
        pushUnique(next.learnedLettersByLanguage, lang, itemId);
      } else {
        pushUnique(next.learnedVocabularyByLanguage, lang, `${entry.moduleId}:${itemId}`);
      }
    }
  }

  // Backfill v1 completedStories to 'en' only if no per-language story map exists yet.
  if (
    Object.keys(next.completedStoriesByLanguage).length === 0 &&
    next.completedStories.length > 0
  ) {
    next.completedStoriesByLanguage.en = [...next.completedStories];
  }

  return next;
}

/**
 * Pure reducer applying a single semantic ProgressEvent onto a ProgressSnapshot.
 * Exported for deterministic unit testing.
 */
export function applyProgressEvent(
  snapshot: ProgressSnapshot,
  event: ProgressEvent
): ProgressSnapshot {
  const next = migrateProgressSnapshot(cloneSnapshot(snapshot));
  const lang = event.languageCode || 'en';
  next.activeLanguage = lang;

  if (event.type === 'language_selected') {
    next.recentActivity = [event, ...next.recentActivity].slice(0, MAX_RECENT_ACTIVITY);
    return next;
  }

  const key = `${lang}:${event.moduleId}`;
  const existing: ModuleProgress = next.modules[key] ?? {
    moduleId: event.moduleId,
    languageCode: lang,
    sessionsCount: 0,
    itemsExplored: [],
    quizAttempts: 0,
    bestQuizScore: 0,
    completedCount: 0,
    lastVisitedAt: null,
  };

  existing.lastVisitedAt = event.timestamp;
  next.lastVisitedModule = event.moduleId;
  next.lastVisitedAt = event.timestamp;

  if (event.type === 'module_opened') {
    existing.sessionsCount += 1;
  }

  if (event.type === 'item_viewed' && event.itemId) {
    if (!existing.itemsExplored.includes(event.itemId)) {
      existing.itemsExplored.push(event.itemId);
    }
    if (event.moduleId === 'alphabet') {
      pushUnique(next.learnedLettersByLanguage, lang, event.itemId);
    }
    const vocabKey = `${event.moduleId}:${event.itemId}`;
    if (!next.learnedVocabulary.includes(vocabKey)) {
      next.learnedVocabulary.push(vocabKey);
    }
    pushUnique(next.learnedVocabularyByLanguage, lang, vocabKey);
  }

  if (event.type === 'equation_solved') {
    existing.completedCount += 1;
    if (existing.completedCount > existing.bestQuizScore) {
      existing.bestQuizScore = existing.completedCount;
    }
  }

  if (event.type === 'quiz_attempt') {
    existing.quizAttempts += 1;
  }

  if (event.type === 'activity_completed') {
    existing.completedCount += 1;
    existing.quizAttempts += 1;
    const scoreMeta = event.metadata?.score;
    if (typeof scoreMeta === 'number' && Number.isFinite(scoreMeta) && scoreMeta > existing.bestQuizScore) {
      existing.bestQuizScore = scoreMeta;
    }
    if (event.moduleId === 'stories' && event.itemId?.startsWith('story:')) {
      const storyId = event.itemId.slice('story:'.length);
      if (storyId) {
        if (!next.completedStories.includes(storyId)) {
          next.completedStories.push(storyId);
        }
        pushUnique(next.completedStoriesByLanguage, lang, storyId);
      }
    }
  }

  next.modules[key] = existing;
  next.recentActivity = [event, ...next.recentActivity].slice(0, MAX_RECENT_ACTIVITY);
  return next;
}

/**
 * Platform-aware ProgressTracker backed by IndexedDB on web and native
 * Preferences (SharedPreferences / UserDefaults) on Android/iOS,
 * sharing the exact same v2 ProgressSnapshot schema and graceful in-memory fallback.
 */
export class IndexedDbProgressTracker implements ProgressTracker {
  private memorySnapshot: ProgressSnapshot | null = null;
  private readonly storage: ProgressStorage;
  private queue: Promise<void> = Promise.resolve();

  constructor(storage?: ProgressStorage) {
    this.storage = storage ?? createProgressStorage();
  }

  getStorageName(): ProgressStorage['storageName'] {
    return this.storage.storageName;
  }

  private getMemorySnapshot(): ProgressSnapshot {
    if (!this.memorySnapshot) {
      this.memorySnapshot = createEmptySnapshot();
    }
    return this.memorySnapshot;
  }

  private async loadSnapshot(): Promise<ProgressSnapshot> {
    try {
      const stored = await this.storage.read();
      if (stored && typeof stored === 'object') {
        const migrated = migrateProgressSnapshot(stored);
        this.memorySnapshot = cloneSnapshot(migrated);
        return cloneSnapshot(migrated);
      }
    } catch {
      // Fallback to in-memory snapshot gracefully.
    }
    return cloneSnapshot(this.getMemorySnapshot());
  }

  private async persistSnapshot(snapshot: ProgressSnapshot): Promise<void> {
    this.memorySnapshot = cloneSnapshot(snapshot);
    try {
      await this.storage.write(this.memorySnapshot);
    } catch {
      // Keep in-memory copy if storage quota/privacy mode blocks writes.
    }
  }

  async recordEvent(event: Omit<ProgressEvent, 'timestamp'>): Promise<void> {
    const fullEvent: ProgressEvent = {
      ...event,
      timestamp: Date.now(),
    };
    this.queue = this.queue.then(async () => {
      const current = await this.loadSnapshot();
      const updated = applyProgressEvent(current, fullEvent);
      await this.persistSnapshot(updated);
    });
    return this.queue;
  }

  async getModuleProgress(moduleId: string, languageCode: string): Promise<ModuleProgress> {
    await this.queue;
    const snap = await this.loadSnapshot();
    const key = `${languageCode}:${moduleId}`;
    return (
      snap.modules[key] ?? {
        moduleId,
        languageCode,
        sessionsCount: 0,
        itemsExplored: [],
        quizAttempts: 0,
        bestQuizScore: 0,
        completedCount: 0,
        lastVisitedAt: null,
      }
    );
  }

  async getAllProgress(): Promise<ModuleProgress[]> {
    await this.queue;
    const snap = await this.loadSnapshot();
    return Object.values(snap.modules);
  }

  async getSnapshot(): Promise<ProgressSnapshot> {
    await this.queue;
    return this.loadSnapshot();
  }

  async exportJson(): Promise<string> {
    const snap = await this.getSnapshot();
    return JSON.stringify(snap, null, 2);
  }

  async clear(): Promise<void> {
    this.queue = this.queue.then(async () => {
      const empty = createEmptySnapshot();
      this.memorySnapshot = cloneSnapshot(empty);
      await this.storage.clear();
    });
    return this.queue;
  }
}

export const progressTracker: ProgressTracker = new IndexedDbProgressTracker();
