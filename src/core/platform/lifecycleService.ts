import { App as CapApp } from '@capacitor/app';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { getPlatformCapabilities } from './platformService';

const THEME_STATUS_COLORS: Record<'sunny' | 'sky' | 'meadow', string> = {
  sunny: '#FFF9EF',
  sky: '#EAF8FA',
  meadow: '#EAF8F0',
};

export interface NativeLifecycleHandlers {
  onPause?: () => void;
  onResume?: () => void;
  getCurrentPath: () => string;
  navigateBackOrHome: (targetPath: string) => void;
}

/**
 * Pure decision helper for Android system back-button navigation so toddlers
 * don't accidentally exit active learning activities.
 */
export function resolveAndroidBackAction(currentPath: string, canGoBack: boolean): 'history-back' | 'go-home' | 'exit-app' {
  if (currentPath === '/' || currentPath === '') {
    return 'exit-app';
  }
  if (canGoBack) {
    return 'history-back';
  }
  return 'go-home';
}

export async function applyNativeStatusBar(themeId: 'sunny' | 'sky' | 'meadow'): Promise<void> {
  if (!getPlatformCapabilities().supportsStatusBar) return;
  try {
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: THEME_STATUS_COLORS[themeId] });
    await StatusBar.setOverlaysWebView({ overlay: false });
  } catch {
    // Ignore on emulators or platforms lacking StatusBar support.
  }
}

export async function hideNativeSplashScreen(): Promise<void> {
  if (!getPlatformCapabilities().supportsSplashScreen) return;
  try {
    await SplashScreen.hide({ fadeOutDuration: 250 });
  } catch {
    // Ignore gracefully.
  }
}

export async function configureNativeKeyboard(): Promise<void> {
  if (!getPlatformCapabilities().isNative) return;
  try {
    await Keyboard.setResizeMode({ mode: KeyboardResize.Body });
  } catch {
    // Ignore on platforms where keyboard resize mode is not supported.
  }
}

/**
 * Registers native app lifecycle listeners (pause/resume audio interruption and
 * Android hardware back button). Returns a cleanup callback for React effects.
 */
export function registerNativeLifecycle(handlers: NativeLifecycleHandlers): () => void {
  const caps = getPlatformCapabilities();
  if (!caps.isNative) {
    return () => {};
  }

  let disposed = false;
  const removers: Array<() => Promise<void>> = [];

  void CapApp.addListener('appStateChange', ({ isActive }) => {
    if (isActive) {
      handlers.onResume?.();
    } else {
      handlers.onPause?.();
    }
  }).then((handle) => {
    if (disposed) {
      void handle.remove();
    } else {
      removers.push(() => handle.remove());
    }
  });

  if (caps.supportsHardwareBackButton) {
    void CapApp.addListener('backButton', ({ canGoBack }) => {
      const action = resolveAndroidBackAction(handlers.getCurrentPath(), canGoBack);
      if (action === 'history-back') {
        window.history.back();
      } else if (action === 'go-home') {
        handlers.navigateBackOrHome('/');
      } else {
        void CapApp.exitApp();
      }
    }).then((handle) => {
      if (disposed) {
        void handle.remove();
      } else {
        removers.push(() => handle.remove());
      }
    });
  }

  return () => {
    disposed = true;
    for (const remove of removers) {
      void remove();
    }
  };
}
