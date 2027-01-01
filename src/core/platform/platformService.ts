import { Capacitor } from '@capacitor/core';

export type AppPlatform = 'web' | 'android' | 'ios';

export interface PlatformCapabilities {
  platform: AppPlatform;
  isNative: boolean;
  isAndroid: boolean;
  isIos: boolean;
  isWeb: boolean;
  supportsHaptics: boolean;
  supportsNativeTts: boolean;
  supportsNativePreferences: boolean;
  supportsHardwareBackButton: boolean;
  supportsStatusBar: boolean;
  supportsSplashScreen: boolean;
}

/**
 * Centralized platform detection service.
 * Learning modules must consume shared services/adapters instead of scattering
 * platform conditionals across UI or business logic.
 */
export function getPlatform(): AppPlatform {
  const raw = Capacitor.getPlatform();
  if (raw === 'android' || raw === 'ios') {
    return raw;
  }
  return 'web';
}

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

export function getPlatformCapabilities(): PlatformCapabilities {
  const platform = getPlatform();
  const isNative = platform === 'android' || platform === 'ios';
  const isAndroid = platform === 'android';
  const isIos = platform === 'ios';
  const isWeb = platform === 'web';

  return {
    platform,
    isNative,
    isAndroid,
    isIos,
    isWeb,
    supportsHaptics: isNative,
    supportsNativeTts: isNative,
    supportsNativePreferences: isNative,
    supportsHardwareBackButton: isAndroid,
    supportsStatusBar: isNative,
    supportsSplashScreen: isNative,
  };
}
