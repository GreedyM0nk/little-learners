import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  clearPreferences,
  loadPreferences,
  savePreferences,
  type ParentPreferences,
} from '@/core/storage/preferences';
import { applyTheme } from '@/core/theme/themes';
import { audioService } from '@/core/audio/audioService';
import { applyDocumentLanguage, initI18n } from '@/core/i18n';
import { languageRegistry } from '@/languages/registry';
import type { LanguagePack } from '@/languages/types';

export interface AppContextValue {
  preferences: ParentPreferences;
  updatePreferences: (patch: Partial<ParentPreferences>) => void;
  resetPreferences: () => void;
  activeLanguage: LanguagePack;
  availableLanguages: LanguagePack[];
  audioUnlocked: boolean;
  isSpeaking: boolean;
  isOnline: boolean;
  toggleMute: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<ParentPreferences>(() => {
    const loaded = loadPreferences();
    initI18n(loaded.language);
    return loaded;
  });

  const [audioUnlocked, setAudioUnlocked] = useState(() => audioService.isUnlocked());
  const [isSpeaking, setIsSpeaking] = useState(() => audioService.isSpeaking());
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  const activeLanguage = useMemo(
    () => languageRegistry.get(preferences.language),
    [preferences.language]
  );

  const availableLanguages = useMemo(() => languageRegistry.getAll(), []);

  useEffect(() => {
    applyTheme(preferences.themeId);
  }, [preferences.themeId]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (preferences.reducedMotion) {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    } else {
      document.documentElement.removeAttribute('data-reduced-motion');
    }
  }, [preferences.reducedMotion]);

  useEffect(() => {
    applyDocumentLanguage(activeLanguage);
    initI18n(activeLanguage.code);
  }, [activeLanguage]);

  useEffect(() => {
    audioService.configure({
      volume: preferences.volume,
      speechVolume: preferences.speechVolume,
      sfxVolume: preferences.sfxVolume,
      sfxEnabled: preferences.sfxEnabled,
      voiceEnabled: preferences.voiceEnabled,
      locale: activeLanguage.locale,
    });
  }, [
    preferences.volume,
    preferences.speechVolume,
    preferences.sfxVolume,
    preferences.sfxEnabled,
    preferences.voiceEnabled,
    activeLanguage.locale,
  ]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    return audioService.subscribe((state) => {
      setAudioUnlocked(state.unlocked);
      setIsSpeaking(state.speaking);
    });
  }, []);

  useEffect(() => {
    const unlockOnce = () => {
      audioService.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true, once: true });
    window.addEventListener('keydown', unlockOnce, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const updatePreferences = useCallback((patch: Partial<ParentPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetPreferences = useCallback(() => {
    audioService.stopAll();
    const defaults = clearPreferences();
    setPreferences(defaults);
  }, []);

  const toggleMute = useCallback(() => {
    audioService.unlock();
    setPreferences((prev) => {
      const anyOn = prev.sfxEnabled || prev.voiceEnabled;
      return {
        ...prev,
        sfxEnabled: !anyOn,
        voiceEnabled: !anyOn,
      };
    });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      preferences,
      updatePreferences,
      resetPreferences,
      activeLanguage,
      availableLanguages,
      audioUnlocked,
      isSpeaking,
      isOnline,
      toggleMute,
    }),
    [
      preferences,
      updatePreferences,
      resetPreferences,
      activeLanguage,
      availableLanguages,
      audioUnlocked,
      isSpeaking,
      isOnline,
      toggleMute,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
