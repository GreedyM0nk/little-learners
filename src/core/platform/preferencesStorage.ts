import { Preferences } from '@capacitor/preferences';
import {
  loadPreferences,
  savePreferences,
  clearPreferences,
  PREFERENCES_STORAGE_KEY,
  type ParentPreferences,
} from '@/core/storage/preferences';
import { getPlatformCapabilities } from './platformService';

/**
 * Mirrors ParentPreferences into native SharedPreferences (Android) or UserDefaults (iOS)
 * while keeping localStorage synchronous and untouched on web.
 */
export async function hydratePreferencesFromNative(): Promise<ParentPreferences | null> {
  if (!getPlatformCapabilities().supportsNativePreferences) return null;
  try {
    const { value } = await Preferences.get({ key: PREFERENCES_STORAGE_KEY });
    if (!value) {
      // Seed native store from existing WebView localStorage if present.
      const local = loadPreferences();
      await Preferences.set({
        key: PREFERENCES_STORAGE_KEY,
        value: JSON.stringify(local),
      });
      return local;
    }
    const parsed = JSON.parse(value) as ParentPreferences;
    savePreferences(parsed);
    return loadPreferences();
  } catch {
    return null;
  }
}

export async function persistPreferencesToNative(prefs: ParentPreferences): Promise<void> {
  if (!getPlatformCapabilities().supportsNativePreferences) return;
  try {
    await Preferences.set({
      key: PREFERENCES_STORAGE_KEY,
      value: JSON.stringify(prefs),
    });
  } catch {
    // WebView localStorage copy remains intact as backup.
  }
}

export async function clearPreferencesFromNative(): Promise<ParentPreferences> {
  const defaults = clearPreferences();
  if (getPlatformCapabilities().supportsNativePreferences) {
    try {
      await Preferences.remove({ key: PREFERENCES_STORAGE_KEY });
    } catch {
      // Ignore removal error gracefully.
    }
  }
  return defaults;
}
