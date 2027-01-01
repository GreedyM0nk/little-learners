import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Capacitor } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import {
  AndroidProgressStorage,
  HapticsService,
  IOSProgressStorage,
  NATIVE_PROGRESS_KEY,
  NativeTtsAdapter,
  WebProgressStorage,
  createProgressStorage,
  getPlatformCapabilities,
  resolveAndroidBackAction,
} from './index';
import { IndexedDbProgressTracker, createEmptySnapshot } from '@/core/progress/types';
import { loadPreferences, PREFERENCES_STORAGE_KEY, PREFERENCES_VERSION } from '@/core/storage/preferences';

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    getPlatform: vi.fn(() => 'web'),
    isNativePlatform: vi.fn(() => false),
  },
}));

vi.mock('@capacitor/haptics', () => ({
  ImpactStyle: { Light: 'LIGHT', Medium: 'MEDIUM', Heavy: 'HEAVY' },
  NotificationType: { Success: 'SUCCESS', Warning: 'WARNING', Error: 'ERROR' },
  Haptics: {
    impact: vi.fn(async () => {}),
    notification: vi.fn(async () => {}),
  },
}));

const prefStore = new Map<string, string>();
vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(async ({ key }: { key: string }) => ({ value: prefStore.get(key) ?? null })),
    set: vi.fn(async ({ key, value }: { key: string; value: string }) => {
      prefStore.set(key, value);
    }),
    remove: vi.fn(async ({ key }: { key: string }) => {
      prefStore.delete(key);
    }),
  },
}));

vi.mock('@capacitor-community/text-to-speech', () => ({
  TextToSpeech: {
    getSupportedLanguages: vi.fn(async () => ({ languages: ['en-US'] })),
    speak: vi.fn(async () => {}),
    stop: vi.fn(async () => {}),
  },
}));

describe('Phase 6 Platform Adapters & Mobile Services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prefStore.clear();
    vi.mocked(Capacitor.getPlatform).mockReturnValue('web');
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
  });

  it('detects web, android, and ios capabilities cleanly via centralized platformService', () => {
    const webCaps = getPlatformCapabilities();
    expect(webCaps.platform).toBe('web');
    expect(webCaps.isWeb).toBe(true);
    expect(webCaps.supportsHaptics).toBe(false);
    expect(webCaps.supportsHardwareBackButton).toBe(false);
    expect(createProgressStorage('web')).toBeInstanceOf(WebProgressStorage);

    vi.mocked(Capacitor.getPlatform).mockReturnValue('android');
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
    const androidCaps = getPlatformCapabilities();
    expect(androidCaps.isAndroid).toBe(true);
    expect(androidCaps.supportsHaptics).toBe(true);
    expect(androidCaps.supportsNativeTts).toBe(true);
    expect(androidCaps.supportsHardwareBackButton).toBe(true);
    expect(createProgressStorage('android')).toBeInstanceOf(AndroidProgressStorage);

    vi.mocked(Capacitor.getPlatform).mockReturnValue('ios');
    const iosCaps = getPlatformCapabilities();
    expect(iosCaps.isIos).toBe(true);
    expect(iosCaps.supportsHaptics).toBe(true);
    expect(iosCaps.supportsHardwareBackButton).toBe(false);
    expect(createProgressStorage('ios')).toBeInstanceOf(IOSProgressStorage);
  });

  it('respects hapticsEnabled preference and stays a safe no-op on web browsers', async () => {
    const svc = new HapticsService();
    await svc.tap();
    expect(Haptics.impact).not.toHaveBeenCalled();

    vi.mocked(Capacitor.getPlatform).mockReturnValue('android');
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);

    svc.configure(false);
    await svc.success();
    expect(Haptics.notification).not.toHaveBeenCalled();

    svc.configure(true);
    await svc.tap();
    await svc.success();
    await svc.retry();
    expect(Haptics.impact).toHaveBeenCalledTimes(1);
    expect(Haptics.notification).toHaveBeenCalledTimes(2);
  });

  it('blocks English native TTS from reading Bengali or Hindi text and allows matching native voices', async () => {
    vi.mocked(Capacitor.getPlatform).mockReturnValue('android');
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);

    const adapter = new NativeTtsAdapter();
    vi.mocked(TextToSpeech.getSupportedLanguages).mockResolvedValue({ languages: ['en-US'] });

    const blocked = await adapter.speak('আম', { locale: 'bn-IN' });
    expect(blocked.status).toBe('voice-unavailable');
    expect(TextToSpeech.speak).not.toHaveBeenCalled();

    adapter.clearCache();
    vi.mocked(TextToSpeech.getSupportedLanguages).mockResolvedValue({ languages: ['en-US', 'hi-IN'] });
    const ok = await adapter.speak('आम', { locale: 'hi-IN' });
    expect(ok.status).toBe('spoken');
    expect(TextToSpeech.speak).toHaveBeenCalledTimes(1);
    expect(vi.mocked(TextToSpeech.speak).mock.calls[0][0].lang).toBe('hi-IN');
  });

  it('keeps identical v2 JSON schema across Android/iOS ProgressStorage and recovers from backup key', async () => {
    const androidStore = new AndroidProgressStorage();
    const tracker = new IndexedDbProgressTracker(androidStore);

    await tracker.recordEvent({
      moduleId: 'alphabet',
      languageCode: 'bn',
      type: 'item_viewed',
      itemId: 'bn-vowel-1',
    });

    const exported = JSON.parse(await tracker.exportJson()) as {
      version: number;
      learnedLettersByLanguage: Record<string, string[]>;
    };
    expect(exported.version).toBe(2);
    expect(exported.learnedLettersByLanguage.bn).toContain('bn-vowel-1');
    expect(Preferences.set).toHaveBeenCalled();

    // Simulate interrupted primary write (missing key) -> recover from backup key.
    prefStore.delete(NATIVE_PROGRESS_KEY);
    const recoveredMissing = await androidStore.read();
    expect(recoveredMissing?.learnedLettersByLanguage.bn).toContain('bn-vowel-1');

    // Simulate corrupted/truncated primary JSON -> still recover from valid backup key and repair primary.
    prefStore.set(NATIVE_PROGRESS_KEY, '{"version":2,"corrupt');
    const recoveredCorrupt = await androidStore.read();
    expect(recoveredCorrupt?.learnedLettersByLanguage.bn).toContain('bn-vowel-1');
    expect(() => JSON.parse(prefStore.get(NATIVE_PROGRESS_KEY) ?? '')).not.toThrow();

    // Clear removes both primary and backup keys cleanly.
    await tracker.clear();
    expect(prefStore.has(NATIVE_PROGRESS_KEY)).toBe(false);
    expect(prefStore.has(`${NATIVE_PROGRESS_KEY}:bak`)).toBe(false);

    const iosStore = new IOSProgressStorage();
    const empty = createEmptySnapshot();
    await iosStore.write(empty);
    const iosSnap = await iosStore.read();
    expect(iosSnap?.version).toBe(2);
  });

  it('resolves Android hardware back button safely without accidental exit mid-activity', () => {
    expect(resolveAndroidBackAction('/', false)).toBe('exit-app');
    expect(resolveAndroidBackAction('/', true)).toBe('exit-app');
    expect(resolveAndroidBackAction('/alphabet', true)).toBe('history-back');
    expect(resolveAndroidBackAction('/animals', false)).toBe('go-home');
    expect(resolveAndroidBackAction('/stories', false)).toBe('go-home');
  });

  it('migrates v4 preferences cleanly with hapticsEnabled defaulting to true', () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ version: 4, language: 'bn', enabledLanguages: ['en', 'bn'] })
    );
    const loaded = loadPreferences();
    expect(loaded.version).toBe(PREFERENCES_VERSION);
    expect(loaded.language).toBe('bn');
    expect(loaded.hapticsEnabled).toBe(true);
    window.localStorage.removeItem(PREFERENCES_STORAGE_KEY);
  });
});
