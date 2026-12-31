import { describe, expect, it, beforeEach } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  clearPreferences,
  loadPreferences,
  savePreferences,
} from './preferences';

describe('Preferences Storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns defaults when storage is empty', () => {
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('persists and sanitizes valid preferences including Phase 2 fields', () => {
    savePreferences({
      ...DEFAULT_PREFERENCES,
      volume: 1.8, // clamped to 1
      speechVolume: -0.2, // clamped to 0
      sfxVolume: 1.5, // clamped to 1
      autoAdvanceDelayMs: 500, // clamped to 2000
      difficulty: 'explorer',
      quizDifficulty: 'advanced',
      visualCountingMode: false,
      reducedMotion: true,
      autoAdvance: true,
      autoPronounce: false,
      themeId: 'sky',
    });

    const loaded = loadPreferences();
    expect(loaded.volume).toBe(1);
    expect(loaded.speechVolume).toBe(0);
    expect(loaded.sfxVolume).toBe(1);
    expect(loaded.autoAdvanceDelayMs).toBe(2000);
    expect(loaded.difficulty).toBe('explorer');
    expect(loaded.quizDifficulty).toBe('advanced');
    expect(loaded.visualCountingMode).toBe(false);
    expect(loaded.reducedMotion).toBe(true);
    expect(loaded.autoAdvance).toBe(true);
    expect(loaded.autoPronounce).toBe(false);
    expect(loaded.themeId).toBe('sky');
  });

  it('migrates v1 preferences that only saved master volume', () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ version: 1, volume: 0.45, difficulty: 'toddler', themeId: 'meadow' })
    );

    const loaded = loadPreferences();
    expect(loaded.speechVolume).toBe(0.45);
    expect(loaded.sfxVolume).toBe(0.45);
    expect(loaded.themeId).toBe('meadow');
    expect(loaded.quizDifficulty).toBe('intermediate');
  });

  it('recovers gracefully from corrupt JSON', () => {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, '{broken json');
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('resets back to defaults on clear', () => {
    savePreferences({ ...DEFAULT_PREFERENCES, sfxEnabled: false, reducedMotion: true });
    const reset = clearPreferences();
    expect(reset).toEqual(DEFAULT_PREFERENCES);
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });
});
