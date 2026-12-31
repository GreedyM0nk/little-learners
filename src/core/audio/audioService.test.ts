import { describe, expect, it, vi, beforeEach } from 'vitest';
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

  it('speaks using SpeechSynthesis when voice is enabled', async () => {
    service.configure({ voiceEnabled: true, volume: 0.9, locale: 'en-US' });
    const promise = service.speak('Apple');
    // Immediately resolve mocked utterance callback if needed
    const mockSpeak = window.speechSynthesis.speak as ReturnType<typeof vi.fn>;
    expect(mockSpeak).toHaveBeenCalledTimes(1);
    const utterance = mockSpeak.mock.calls[0][0] as { text: string; onend?: () => void };
    expect(utterance.text).toBe('Apple');
    utterance.onend?.();
    await promise;
  });

  it('respects voiceEnabled=false and skips speech', async () => {
    service.configure({ voiceEnabled: false, volume: 0.9 });
    await service.speak('Quiet');
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it('respects volume=0 and skips speech', async () => {
    service.configure({ voiceEnabled: true, volume: 0 });
    await service.speak('Muted');
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });
});
