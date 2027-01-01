export {
  getPlatform,
  isNativePlatform,
  getPlatformCapabilities,
  type AppPlatform,
  type PlatformCapabilities,
} from './platformService';
export { hapticsService, HapticsService } from './hapticsService';
export { nativeTtsAdapter, NativeTtsAdapter, type NativeSpeakResult } from './nativeTtsAdapter';
export {
  createProgressStorage,
  WebProgressStorage,
  AndroidProgressStorage,
  IOSProgressStorage,
  NATIVE_PROGRESS_KEY,
  type ProgressStorage,
} from './progressStorage';
export {
  hydratePreferencesFromNative,
  persistPreferencesToNative,
  clearPreferencesFromNative,
} from './preferencesStorage';
export {
  applyNativeStatusBar,
  hideNativeSplashScreen,
  configureNativeKeyboard,
  registerNativeLifecycle,
  resolveAndroidBackAction,
  type NativeLifecycleHandlers,
} from './lifecycleService';
