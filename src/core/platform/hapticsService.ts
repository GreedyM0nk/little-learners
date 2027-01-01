import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { getPlatformCapabilities } from './platformService';

/**
 * Subtle, child-friendly haptic feedback service.
 * Safe no-op on web browsers and whenever parents disable haptics.
 */
export class HapticsService {
  private enabled = true;

  configure(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private canVibrate(): boolean {
    return this.enabled && getPlatformCapabilities().supportsHaptics;
  }

  async tap(): Promise<void> {
    if (!this.canVibrate()) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // Ignore on devices without haptic hardware.
    }
  }

  async success(): Promise<void> {
    if (!this.canVibrate()) return;
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {
      // Ignore gracefully.
    }
  }

  async retry(): Promise<void> {
    if (!this.canVibrate()) return;
    try {
      await Haptics.notification({ type: NotificationType.Warning });
    } catch {
      // Ignore gracefully.
    }
  }

  async celebrate(): Promise<void> {
    if (!this.canVibrate()) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch {
      // Ignore gracefully.
    }
  }
}

export const hapticsService = new HapticsService();
