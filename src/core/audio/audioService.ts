import { Howl, Howler } from 'howler';
import type { AudioReference } from '@/core/assets/manifest';

export type SfxName = 'tap' | 'pop' | 'success' | 'bump' | 'flip' | 'chime';

const SFX_PATHS: Record<SfxName, string> = {
  tap: '/assets/audio/sfx/tap.wav',
  pop: '/assets/audio/sfx/pop.wav',
  success: '/assets/audio/sfx/success.wav',
  bump: '/assets/audio/sfx/bump.wav',
  flip: '/assets/audio/sfx/flip.wav',
  chime: '/assets/audio/sfx/chime.wav',
};

export interface AudioConfig {
  volume: number;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  locale: string;
}

type AudioListener = (state: { unlocked: boolean; speaking: boolean }) => void;

/**
 * Centralized audio service combining:
 * 1. Howler.js for local SFX & recorded voice pack files.
 * 2. Web Audio API synthesized fallback chimes (zero latency, works offline).
 * 3. Offline browser Web Speech API fallback when no recorded voice file exists.
 *
 * Ensures playback only initializes/unlocks after a user interaction.
 */
export class AudioService {
  private config: AudioConfig = {
    volume: 0.85,
    sfxEnabled: true,
    voiceEnabled: true,
    locale: 'en-US',
  };

  private unlocked = false;
  private speaking = false;
  private audioCtx: AudioContext | null = null;
  private sfxCache = new Map<SfxName, Howl>();
  private activeVoiceHowl: Howl | null = null;
  private listeners = new Set<AudioListener>();
  private sequenceToken = 0;

  configure(next: Partial<AudioConfig>): void {
    this.config = { ...this.config, ...next };
    try {
      Howler.volume(this.config.volume);
    } catch {
      // Ignore in test/headless environments without audio devices.
    }
  }

  getConfig(): AudioConfig {
    return { ...this.config };
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  isSpeaking(): boolean {
    return this.speaking;
  }

  subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = { unlocked: this.unlocked, speaking: this.speaking };
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  /** Must be triggered by a user gesture (click/tap/keydown). */
  unlock(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.emit();
    }

    try {
      const ctx = this.ensureAudioContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore browsers that restrict AudioContext creation.
    }
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.audioCtx) return this.audioCtx;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.audioCtx = new AudioCtx();
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  playSfx(name: SfxName): void {
    this.unlock();
    if (!this.config.sfxEnabled || this.config.volume <= 0) return;

    // Try Howler local WAV first; synthesize friendly Web Audio tone as resilient fallback.
    try {
      let howl = this.sfxCache.get(name);
      if (!howl) {
        howl = new Howl({
          src: [SFX_PATHS[name]],
          volume: Math.min(1, this.config.volume * 0.7),
          preload: true,
          onloaderror: () => {
            this.playSynthTone(name);
          },
          onplayerror: () => {
            this.playSynthTone(name);
          },
        });
        this.sfxCache.set(name, howl);
      }
      howl.volume(Math.min(1, this.config.volume * 0.7));
      howl.play();
    } catch {
      this.playSynthTone(name);
    }
  }

  private playSynthTone(name: SfxName): void {
    const ctx = this.ensureAudioContext();
    if (!ctx || this.config.volume <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const vol = Math.min(0.25, this.config.volume * 0.22);

    switch (name) {
      case 'tap':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
        break;
      case 'pop':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
        break;
      case 'flip':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
        gain.gain.setValueAtTime(vol * 0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
        break;
      case 'bump':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.16);
        gain.gain.setValueAtTime(vol * 0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
        break;
      case 'success':
      case 'chime':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.44);
        break;
    }
  }

  /**
   * Plays an AudioReference:
   * 1. If a local `file` path is provided, plays it via Howler.js.
   * 2. Otherwise (or on load error), speaks `speechText` using browser Web Speech API.
   * 3. If speech synthesis is unavailable, plays a gentle chime so feedback never silently breaks.
   */
  async playReference(ref: AudioReference, locale?: string): Promise<void> {
    this.unlock();
    if (!this.config.voiceEnabled || this.config.volume <= 0) return;

    this.stopSpeech();
    const token = ++this.sequenceToken;

    if (ref.file) {
      const played = await this.tryPlayFile(ref.file, token);
      if (played || token !== this.sequenceToken) return;
    }

    await this.speak(ref.speechText, {
      locale: locale ?? this.config.locale,
      rate: ref.speechRate ?? 0.92,
      pitch: ref.speechPitch ?? 1.1,
      token,
    });
  }

  private tryPlayFile(src: string, token: number): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        const howl = new Howl({
          src: [src],
          volume: this.config.volume,
          html5: false,
          onplay: () => {
            if (token === this.sequenceToken) {
              this.speaking = true;
              this.emit();
            }
          },
          onend: () => {
            if (this.activeVoiceHowl === howl) this.activeVoiceHowl = null;
            if (token === this.sequenceToken) {
              this.speaking = false;
              this.emit();
            }
            resolve(true);
          },
          onloaderror: () => {
            if (this.activeVoiceHowl === howl) this.activeVoiceHowl = null;
            resolve(false);
          },
          onplayerror: () => {
            if (this.activeVoiceHowl === howl) this.activeVoiceHowl = null;
            resolve(false);
          },
        });
        this.activeVoiceHowl = howl;
        howl.play();
      } catch {
        resolve(false);
      }
    });
  }

  async speak(
    text: string,
    options?: { locale?: string; rate?: number; pitch?: number; token?: number }
  ): Promise<void> {
    this.unlock();
    if (!this.config.voiceEnabled || this.config.volume <= 0 || !text.trim()) return;

    const token = options?.token ?? ++this.sequenceToken;
    if (options?.token === undefined) {
      this.stopSpeech();
      this.sequenceToken = token;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      this.playSynthTone('chime');
      return;
    }

    await new Promise<void>((resolve) => {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = options?.locale ?? this.config.locale;
        utterance.rate = options?.rate ?? 0.92;
        utterance.pitch = options?.pitch ?? 1.1;
        utterance.volume = this.config.volume;

        // Try matching a voice for the requested locale.
        const voices = synth.getVoices?.() ?? [];
        const langPrefix = utterance.lang.split('-')[0].toLowerCase();
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase() === utterance.lang.toLowerCase()) ??
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }

        const finish = () => {
          if (token === this.sequenceToken) {
            this.speaking = false;
            this.emit();
          }
          resolve();
        };

        utterance.onstart = () => {
          if (token === this.sequenceToken) {
            this.speaking = true;
            this.emit();
          }
        };
        utterance.onend = finish;
        utterance.onerror = finish;

        synth.speak(utterance);
        // Safety resolve timeout in case a browser never fires onend.
        window.setTimeout(finish, Math.max(2500, text.length * 140));
      } catch {
        this.playSynthTone('chime');
        resolve();
      }
    });
  }

  /** Plays a sequence of AudioReferences back-to-back, cancelling if user taps something else. */
  async playSequence(refs: AudioReference[], locale?: string): Promise<void> {
    this.unlock();
    if (!this.config.voiceEnabled || this.config.volume <= 0) return;

    this.stopSpeech();
    const myToken = ++this.sequenceToken;

    for (const ref of refs) {
      if (myToken !== this.sequenceToken) return;
      if (ref.file) {
        const played = await this.tryPlayFile(ref.file, myToken);
        if (played) continue;
      }
      if (myToken !== this.sequenceToken) return;
      await this.speak(ref.speechText, {
        locale: locale ?? this.config.locale,
        rate: ref.speechRate ?? 0.92,
        pitch: ref.speechPitch ?? 1.1,
        token: myToken,
      });
    }
  }

  stopSpeech(): void {
    this.sequenceToken++;
    if (this.activeVoiceHowl) {
      try {
        this.activeVoiceHowl.stop();
      } catch {
        // ignore
      }
      this.activeVoiceHowl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.speaking) {
      this.speaking = false;
      this.emit();
    }
  }

  stopAll(): void {
    this.stopSpeech();
    for (const howl of this.sfxCache.values()) {
      try {
        howl.stop();
      } catch {
        // ignore
      }
    }
  }
}

export const audioService = new AudioService();
