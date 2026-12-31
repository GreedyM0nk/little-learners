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

  it('persists and sanitizes valid preferences', () => {
    savePreferences({
      ...DEFAULT_PREFERENCES,
      volume: 1.8, // clamped to 1
      difficulty: 'explorer',
      themeId: 'sky',
    });

    const loaded = loadPreferences();
    expect(loaded.volume).toBe(1);
    expect(loaded.difficulty).toBe('explorer');
    expect(loaded.themeId).toBe('sky');
  });

  it('recovers gracefully from corrupt JSON', () => {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, '{broken json');
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('resets back to defaults on clear', () => {
    savePreferences({ ...DEFAULT_PREFERENCES, sfxEnabled: false });
    const reset = clearPreferences();
    expect(reset).toEqual(DEFAULT_PREFERENCES);
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });
});
