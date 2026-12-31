export type DifficultyLevel = 'toddler' | 'explorer';

export interface ParentPreferences {
  version: number;
  volume: number; // 0.0 to 1.0
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  difficulty: DifficultyLevel;
  language: string;
  themeId: 'sunny' | 'sky' | 'meadow';
  showCountingObjects: boolean;
  showBothCases: boolean;
}

export const PREFERENCES_STORAGE_KEY = 'little-learners:preferences';
export const PREFERENCES_VERSION = 1;

export const DEFAULT_PREFERENCES: ParentPreferences = {
  version: PREFERENCES_VERSION,
  volume: 0.85,
  sfxEnabled: true,
  voiceEnabled: true,
  difficulty: 'toddler',
  language: 'en',
  themeId: 'sunny',
  showCountingObjects: true,
  showBothCases: true,
};

function clampVolume(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return DEFAULT_PREFERENCES.volume;
  }
  return Math.min(1, Math.max(0, value));
}

function sanitizePreferences(raw: unknown): ParentPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PREFERENCES };
  }
  const obj = raw as Partial<ParentPreferences>;
  const themeId =
    obj.themeId === 'sunny' || obj.themeId === 'sky' || obj.themeId === 'meadow'
      ? obj.themeId
      : DEFAULT_PREFERENCES.themeId;
  const difficulty =
    obj.difficulty === 'toddler' || obj.difficulty === 'explorer'
      ? obj.difficulty
      : DEFAULT_PREFERENCES.difficulty;

  return {
    version: PREFERENCES_VERSION,
    volume: clampVolume(obj.volume),
    sfxEnabled: typeof obj.sfxEnabled === 'boolean' ? obj.sfxEnabled : DEFAULT_PREFERENCES.sfxEnabled,
    voiceEnabled: typeof obj.voiceEnabled === 'boolean' ? obj.voiceEnabled : DEFAULT_PREFERENCES.voiceEnabled,
    difficulty,
    language: typeof obj.language === 'string' && obj.language.trim() ? obj.language : DEFAULT_PREFERENCES.language,
    themeId,
    showCountingObjects:
      typeof obj.showCountingObjects === 'boolean'
        ? obj.showCountingObjects
        : DEFAULT_PREFERENCES.showCountingObjects,
    showBothCases:
      typeof obj.showBothCases === 'boolean' ? obj.showBothCases : DEFAULT_PREFERENCES.showBothCases,
  };
}

export function loadPreferences(storage?: Storage): ParentPreferences {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return { ...DEFAULT_PREFERENCES };
    const raw = target.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    return sanitizePreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs: ParentPreferences, storage?: Storage): void {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return;
    target.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(sanitizePreferences(prefs)));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

export function clearPreferences(storage?: Storage): ParentPreferences {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    target?.removeItem(PREFERENCES_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
  return { ...DEFAULT_PREFERENCES };
}
