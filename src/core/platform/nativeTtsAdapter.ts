import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { getPlatformCapabilities } from './platformService';

export interface NativeSpeakOptions {
  locale: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

export type NativeSpeakResult =
  | { status: 'spoken' }
  | { status: 'voice-unavailable' }
  | { status: 'unsupported' };

function normalizeLocale(value: string): string {
  return value.trim().toLowerCase().replace('_', '-');
}

function matchesLocale(candidate: string, target: string): boolean {
  const normCandidate = normalizeLocale(candidate);
  const normTarget = normalizeLocale(target);
  const prefix = normTarget.split('-')[0];
  return normCandidate === normTarget || normCandidate.startsWith(`${prefix}-`) || normCandidate === prefix;
}

/**
 * Native TTS adapter backed by Android TextToSpeech / iOS AVSpeechSynthesizer.
 * Strictly checks native voice/language availability so English voices are never
 * used to read Bengali or Hindi text.
 */
export class NativeTtsAdapter {
  private supportedLanguagesCache: string[] | null = null;

  isAvailable(): boolean {
    return getPlatformCapabilities().supportsNativeTts;
  }

  clearCache(): void {
    this.supportedLanguagesCache = null;
  }

  async getSupportedLanguages(): Promise<string[]> {
    if (!this.isAvailable()) return [];
    if (this.supportedLanguagesCache !== null) {
      return this.supportedLanguagesCache;
    }
    try {
      const result = await TextToSpeech.getSupportedLanguages();
      this.supportedLanguagesCache = Array.isArray(result.languages) ? result.languages : [];
      return this.supportedLanguagesCache;
    } catch {
      return [];
    }
  }

  async hasVoiceForLocale(locale: string): Promise<boolean> {
    if (!this.isAvailable()) return false;
    const languages = await this.getSupportedLanguages();
    if (languages.length === 0) return false;
    return languages.some((lang) => matchesLocale(lang, locale));
  }

  async speak(text: string, options: NativeSpeakOptions): Promise<NativeSpeakResult> {
    if (!this.isAvailable()) {
      return { status: 'unsupported' };
    }
    const targetPrefix = normalizeLocale(options.locale).split('-')[0];
    const hasMatch = await this.hasVoiceForLocale(options.locale);

    // Strictly block mismatched/English voices from reading non-English text.
    if (targetPrefix !== 'en' && !hasMatch) {
      return { status: 'voice-unavailable' };
    }

    try {
      await TextToSpeech.stop();
      await TextToSpeech.speak({
        text,
        lang: options.locale,
        rate: options.rate ?? 0.92,
        pitch: options.pitch ?? 1.05,
        volume: options.volume ?? 0.85,
        category: 'ambient',
      });
      return { status: 'spoken' };
    } catch {
      return targetPrefix !== 'en' ? { status: 'voice-unavailable' } : { status: 'unsupported' };
    }
  }

  async stop(): Promise<void> {
    if (!this.isAvailable()) return;
    try {
      await TextToSpeech.stop();
    } catch {
      // Ignore stop failures when idle.
    }
  }
}

export const nativeTtsAdapter = new NativeTtsAdapter();
