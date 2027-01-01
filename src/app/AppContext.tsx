import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  clearPreferences,
  loadPreferences,
  savePreferences,
  type ParentPreferences,
} from '@/core/storage/preferences';
import {
  applyNativeStatusBar,
  clearPreferencesFromNative,
  configureNativeKeyboard,
  hapticsService,
  hideNativeSplashScreen,
  hydratePreferencesFromNative,
  persistPreferencesToNative,
} from '@/core/platform';
import { applyTheme } from '@/core/theme/themes';
import { audioService } from '@/core/audio/audioService';
import { applyDocumentLanguage, ensureLanguagePackLoaded, initI18n, registerBuiltInLanguages } from '@/core/i18n';
import { progressTracker } from '@/core/progress/types';
import { languageRegistry } from '@/languages/registry';
import type { LanguageMetadata, LanguagePack } from '@/languages/types';

export interface AppContextValue {
  preferences: ParentPreferences;
  updatePreferences: (patch: Partial<ParentPreferences>) => void;
  resetPreferences: () => void;
  activeLanguage: LanguagePack;
  availableLanguages: LanguagePack[];
  allLanguageMetadata: LanguageMetadata[];
  enabledLanguageMetadata: LanguageMetadata[];
  selectLanguage: (code: string) => Promise<void>;
  isLoadingLanguage: boolean;
  audioUnlocked: boolean;
  isSpeaking: boolean;
  voiceUnavailableLocale: string | null;
  isOnline: boolean;
  parentUnlocked: boolean;
  unlockParent: () => void;
  lockParent: () => void;
  toggleMute: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<ParentPreferences>(() => {
    const loaded = loadPreferences();
    registerBuiltInLanguages();
    initI18n(loaded.language);
    return loaded;
  });

  const [activeLanguage, setActiveLanguage] = useState<LanguagePack>(() =>
    languageRegistry.get(preferences.language)
  );
  const [isLoadingLanguage, setIsLoadingLanguage] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(() => audioService.isUnlocked());
  const [isSpeaking, setIsSpeaking] = useState(() => audioService.isSpeaking());
  const [voiceUnavailableLocale, setVoiceUnavailableLocale] = useState<string | null>(() =>
    audioService.getVoiceUnavailableLocale()
  );
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [parentUnlocked, setParentUnlocked] = useState(false);

  const allLanguageMetadata = useMemo(() => {
    registerBuiltInLanguages();
    return languageRegistry.getAllMetadata();
  }, []);

  const enabledLanguageMetadata = useMemo(() => {
    const filtered = allLanguageMetadata.filter((meta) =>
      preferences.enabledLanguages.includes(meta.code)
    );
    return filtered.length > 0 ? filtered : allLanguageMetadata.slice(0, 1);
  }, [allLanguageMetadata, preferences.enabledLanguages]);

  const availableLanguages = useMemo(() => {
    const loaded = languageRegistry.getAll();
    return loaded.length > 0 ? loaded : [activeLanguage];
  }, [activeLanguage]);

  // Lazy-load the persisted language pack on boot or whenever preferences.language changes externally.
  useEffect(() => {
    let cancelled = false;
    const targetCode = preferences.language;
    if (languageRegistry.isLoaded(targetCode)) {
      const pack = languageRegistry.get(targetCode);
      setActiveLanguage(pack);
      applyDocumentLanguage(pack);
      initI18n(pack.code);
      return;
    }

    setIsLoadingLanguage(true);
    void ensureLanguagePackLoaded(targetCode)
      .then((pack) => {
        if (cancelled) return;
        setActiveLanguage(pack);
        applyDocumentLanguage(pack);
        initI18n(pack.code);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLanguage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [preferences.language]);

  const selectLanguage = useCallback(async (code: string) => {
    audioService.stopSpeech();
    setIsLoadingLanguage(true);
    try {
      const pack = await ensureLanguagePackLoaded(code);
      setActiveLanguage(pack);
      applyDocumentLanguage(pack);
      initI18n(pack.code);
      setPreferences((prev) => ({ ...prev, language: pack.code }));
      void progressTracker.recordEvent({
        moduleId: 'app',
        languageCode: pack.code,
        type: 'language_selected',
        itemId: pack.code,
      });
    } finally {
      setIsLoadingLanguage(false);
    }
  }, []);

  // Hydrate persisted preferences from native SharedPreferences / UserDefaults on mobile boot.
  useEffect(() => {
    let active = true;
    void hydratePreferencesFromNative().then((hydrated) => {
      if (active && hydrated) {
        setPreferences(hydrated);
      }
    });
    void configureNativeKeyboard();
    void hideNativeSplashScreen();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    applyTheme(preferences.themeId);
    void applyNativeStatusBar(preferences.themeId);
  }, [preferences.themeId]);

  useEffect(() => {
    hapticsService.configure(preferences.hapticsEnabled);
  }, [preferences.hapticsEnabled]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (preferences.reducedMotion) {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    } else {
      document.documentElement.removeAttribute('data-reduced-motion');
    }
  }, [preferences.reducedMotion]);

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
    void persistPreferencesToNative(preferences);
  }, [preferences]);

  useEffect(() => {
    return audioService.subscribe((state) => {
      setAudioUnlocked(state.unlocked);
      setIsSpeaking(state.speaking);
      setVoiceUnavailableLocale(state.voiceUnavailableLocale);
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
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      // If active language was disabled by parent, fall back to the first enabled language.
      if (patch.enabledLanguages && patch.enabledLanguages.length > 0 && !patch.enabledLanguages.includes(next.language)) {
        next.language = patch.enabledLanguages[0];
      }
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    audioService.stopAll();
    const defaults = clearPreferences();
    setPreferences(defaults);
    const pack = languageRegistry.get(defaults.language);
    setActiveLanguage(pack);
    applyDocumentLanguage(pack);
    initI18n(pack.code);
    void clearPreferencesFromNative();
  }, []);

  const unlockParent = useCallback(() => setParentUnlocked(true), []);
  const lockParent = useCallback(() => setParentUnlocked(false), []);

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
      allLanguageMetadata,
      enabledLanguageMetadata,
      selectLanguage,
      isLoadingLanguage,
      audioUnlocked,
      isSpeaking,
      voiceUnavailableLocale,
      isOnline,
      parentUnlocked,
      unlockParent,
      lockParent,
      toggleMute,
    }),
    [
      preferences,
      updatePreferences,
      resetPreferences,
      activeLanguage,
      availableLanguages,
      allLanguageMetadata,
      enabledLanguageMetadata,
      selectLanguage,
      isLoadingLanguage,
      audioUnlocked,
      isSpeaking,
      voiceUnavailableLocale,
      isOnline,
      parentUnlocked,
      unlockParent,
      lockParent,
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
