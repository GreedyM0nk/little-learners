import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Howl } from 'howler';
import { AudioService } from './audioService';

describe('AudioService', () => {
  let service: AudioService;

  beforeEach(() => {
    service = new AudioService();
    vi.clearAllMocks();
  });

  it('unlocks cleanly on user interaction', () => {
    expect(service.isUnlocked()).toBe(false);
    service.unlock();
    expect(service.isUnlocked()).toBe(true);
  });

  it('speaks using SpeechSynthesis when voice is enabled and applies speechVolume', async () => {
    service.configure({ voiceEnabled: true, speechVolume: 0.65, sfxVolume: 0.2, locale: 'en-US' });
    const promise = service.speak('Apple');
    const mockSpeak = window.speechSynthesis.speak as ReturnType<typeof vi.fn>;
    expect(mockSpeak).toHaveBeenCalledTimes(1);
    const utterance = mockSpeak.mock.calls[0][0] as {
      text: string;
      volume: number;
      onend?: () => void;
    };
    expect(utterance.text).toBe('Apple');
    expect(utterance.volume).toBeCloseTo(0.65, 2);
    utterance.onend?.();
    await promise;
  });

  it('keeps speech and sound-effect volumes independent', () => {
    service.configure({ speechVolume: 0.3, sfxVolume: 0.9, voiceEnabled: true, sfxEnabled: true });
    const cfg = service.getConfig();
    expect(cfg.speechVolume).toBeCloseTo(0.3, 2);
    expect(cfg.sfxVolume).toBeCloseTo(0.9, 2);

    service.playRetry();
    expect(Howl).toHaveBeenCalled();
  });

  it('replays the last spoken item via replayLast()', async () => {
    const mockSpeak = window.speechSynthesis.speak as ReturnType<typeof vi.fn>;
    const p1 = service.speak('Banana');
    (mockSpeak.mock.calls[0][0] as { onend?: () => void }).onend?.();
    await p1;

    expect(service.hasLastSpoken()).toBe(true);
    const p2 = service.replayLast();
    expect(mockSpeak).toHaveBeenCalledTimes(2);
    expect((mockSpeak.mock.calls[1][0] as { text: string }).text).toBe('Banana');
    (mockSpeak.mock.calls[1][0] as { onend?: () => void }).onend?.();
    await p2;
  });

  it('falls back gracefully to speechSynthesis when a local audio file fails to load', async () => {
    const mockedHowl = Howl as unknown as ReturnType<typeof vi.fn>;
    mockedHowl.mockImplementationOnce(function MockFailHowl(opts: { onloaderror?: () => void }) {
      return {
        play: vi.fn(() => opts.onloaderror?.()),
        stop: vi.fn(),
        volume: vi.fn(),
      };
    });

    const p = service.playReference(
      { file: '/assets/audio/missing/letter-a.mp3', speechText: 'A' },
      'en-US'
    );
    await Promise.resolve();
    const mockSpeak = window.speechSynthesis.speak as ReturnType<typeof vi.fn>;
    expect(mockSpeak).toHaveBeenCalledTimes(1);
    expect((mockSpeak.mock.calls[0][0] as { text: string }).text).toBe('A');
    (mockSpeak.mock.calls[0][0] as { onend?: () => void }).onend?.();
    await p;
  });

  it('respects voiceEnabled=false and skips speech', async () => {
    service.configure({ voiceEnabled: false, speechVolume: 0.9 });
    await service.speak('Quiet');
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it('respects speechVolume=0 and skips speech', async () => {
    service.configure({ voiceEnabled: true, volume: 0 });
    await service.speak('Muted');
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it('cancels speech cleanly via stopSpeech()', () => {
    service.stopSpeech();
    expect(window.speechSynthesis.cancel).toHaveBeenCalled();
    expect(service.isSpeaking()).toBe(false);
  });
});
