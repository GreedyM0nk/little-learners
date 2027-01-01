export type DifficultyLevel = 'toddler' | 'explorer';
export type QuizDifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface ParentPreferences {
  version: number;
  /** Legacy master volume retained for backward compatibility (0.0 to 1.0). */
  volume: number;
  /** Speech pronunciation volume (0.0 to 1.0). */
  speechVolume: number;
  /** Sound-effect volume (0.0 to 1.0). */
  sfxVolume: number;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  /** Automatically speak items when opening or changing cards/rounds. */
  autoPronounce: boolean;
  /** Automatically advance to the next flashcard after a gentle pause. */
  autoAdvance: boolean;
  /** Delay between automatic flashcard advances in milliseconds (2000–10000). */
  autoAdvanceDelayMs: number;
  /** Calculator & general learning safety mode (toddler = 0–10 safe, explorer = up to 20). */
  difficulty: DifficultyLevel;
  /** Quiz choice difficulty (beginner = 2, intermediate = 3, advanced = 4). */
  quizDifficulty: QuizDifficultyLevel;
  language: string;
  themeId: 'sunny' | 'sky' | 'meadow';
  /** Show counting objects in calculator Learning Mode. */
  showCountingObjects: boolean;
  /** Enable/disable the dedicated Visual Counting Mode tab in the calculator. */
  visualCountingMode: boolean;
  /** Active counting object symbol id (e.g., 'apple', 'ball', 'star'). */
  countingObjectId: string;
  showBothCases: boolean;
  /** Parent override to reduce or disable playful motion inside the app. */
  reducedMotion: boolean;
  /** Per-module enable/disable overrides keyed by module id (missing key = enabled). */
  enabledModules: Record<string, boolean>;
  /** Languages parents allow in the child-facing language selector (always keeps at least one). */
  enabledLanguages: string[];
  /** Subtle haptic vibration feedback on supported native mobile devices. */
  hapticsEnabled: boolean;
}

export const PREFERENCES_STORAGE_KEY = 'little-learners:preferences';
export const PREFERENCES_VERSION = 5;

export const DEFAULT_PREFERENCES: ParentPreferences = {
  version: PREFERENCES_VERSION,
  volume: 0.85,
  speechVolume: 0.85,
  sfxVolume: 0.7,
  sfxEnabled: true,
  voiceEnabled: true,
  autoPronounce: true,
  autoAdvance: false,
  autoAdvanceDelayMs: 4000,
  difficulty: 'toddler',
  quizDifficulty: 'intermediate',
  language: 'en',
  themeId: 'sunny',
  showCountingObjects: true,
  visualCountingMode: true,
  countingObjectId: 'apple',
  showBothCases: true,
  reducedMotion: false,
  enabledModules: {},
  enabledLanguages: ['en', 'bn', 'hi'],
  hapticsEnabled: true,
};

export function isModuleEnabled(preferences: Pick<ParentPreferences, 'enabledModules'>, moduleId: string): boolean {
  return preferences.enabledModules[moduleId] !== false;
}

function clampUnit(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return fallback;
  }
  return Math.min(1, Math.max(0, value));
}

function clampDelay(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return DEFAULT_PREFERENCES.autoAdvanceDelayMs;
  }
  return Math.min(10000, Math.max(2000, Math.round(value)));
}

function sanitizeEnabledModules(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === 'boolean') {
      result[key] = value;
    }
  }
  return result;
}

function sanitizeEnabledLanguages(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_PREFERENCES.enabledLanguages];
  const valid = Array.from(
    new Set(
      raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    )
  );
  return valid.length > 0 ? valid : [...DEFAULT_PREFERENCES.enabledLanguages];
}

function sanitizePreferences(raw: unknown): ParentPreferences {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_PREFERENCES,
      enabledModules: {},
      enabledLanguages: [...DEFAULT_PREFERENCES.enabledLanguages],
    };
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
  const quizDifficulty =
    obj.quizDifficulty === 'beginner' ||
    obj.quizDifficulty === 'intermediate' ||
    obj.quizDifficulty === 'advanced'
      ? obj.quizDifficulty
      : DEFAULT_PREFERENCES.quizDifficulty;

  const volume = clampUnit(obj.volume, DEFAULT_PREFERENCES.volume);
  const hasLegacyVolumeOnly =
    obj.volume !== undefined && obj.speechVolume === undefined && obj.sfxVolume === undefined;
  const speechVolume = hasLegacyVolumeOnly
    ? volume
    : clampUnit(obj.speechVolume, DEFAULT_PREFERENCES.speechVolume);
  const sfxVolume = hasLegacyVolumeOnly
    ? volume
    : clampUnit(obj.sfxVolume, DEFAULT_PREFERENCES.sfxVolume);

  return {
    version: PREFERENCES_VERSION,
    volume,
    speechVolume,
    sfxVolume,
    sfxEnabled: typeof obj.sfxEnabled === 'boolean' ? obj.sfxEnabled : DEFAULT_PREFERENCES.sfxEnabled,
    voiceEnabled:
      typeof obj.voiceEnabled === 'boolean' ? obj.voiceEnabled : DEFAULT_PREFERENCES.voiceEnabled,
    autoPronounce:
      typeof obj.autoPronounce === 'boolean' ? obj.autoPronounce : DEFAULT_PREFERENCES.autoPronounce,
    autoAdvance:
      typeof obj.autoAdvance === 'boolean' ? obj.autoAdvance : DEFAULT_PREFERENCES.autoAdvance,
    autoAdvanceDelayMs: clampDelay(obj.autoAdvanceDelayMs),
    difficulty,
    quizDifficulty,
    language:
      typeof obj.language === 'string' && obj.language.trim()
        ? obj.language
        : DEFAULT_PREFERENCES.language,
    themeId,
    showCountingObjects:
      typeof obj.showCountingObjects === 'boolean'
        ? obj.showCountingObjects
        : DEFAULT_PREFERENCES.showCountingObjects,
    visualCountingMode:
      typeof obj.visualCountingMode === 'boolean'
        ? obj.visualCountingMode
        : DEFAULT_PREFERENCES.visualCountingMode,
    countingObjectId:
      typeof obj.countingObjectId === 'string' && obj.countingObjectId.trim()
        ? obj.countingObjectId
        : DEFAULT_PREFERENCES.countingObjectId,
    showBothCases:
      typeof obj.showBothCases === 'boolean' ? obj.showBothCases : DEFAULT_PREFERENCES.showBothCases,
    reducedMotion:
      typeof obj.reducedMotion === 'boolean' ? obj.reducedMotion : DEFAULT_PREFERENCES.reducedMotion,
    enabledModules: sanitizeEnabledModules(obj.enabledModules),
    enabledLanguages: sanitizeEnabledLanguages(obj.enabledLanguages),
    hapticsEnabled:
      typeof obj.hapticsEnabled === 'boolean'
        ? obj.hapticsEnabled
        : DEFAULT_PREFERENCES.hapticsEnabled,
  };
}

export function loadPreferences(storage?: Storage): ParentPreferences {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) {
      return {
        ...DEFAULT_PREFERENCES,
        enabledModules: {},
        enabledLanguages: [...DEFAULT_PREFERENCES.enabledLanguages],
      };
    }
    const raw = target.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_PREFERENCES,
        enabledModules: {},
        enabledLanguages: [...DEFAULT_PREFERENCES.enabledLanguages],
      };
    }
    return sanitizePreferences(JSON.parse(raw));
  } catch {
    return {
      ...DEFAULT_PREFERENCES,
      enabledModules: {},
      enabledLanguages: [...DEFAULT_PREFERENCES.enabledLanguages],
    };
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
  return {
    ...DEFAULT_PREFERENCES,
    enabledModules: {},
    enabledLanguages: [...DEFAULT_PREFERENCES.enabledLanguages],
  };
}
