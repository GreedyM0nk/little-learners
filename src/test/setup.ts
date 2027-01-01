import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Mock matchMedia for reduced-motion & responsive hooks in jsdom.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock SpeechSynthesis API for offline voice tests.
const mockSpeak = vi.fn();
const mockCancel = vi.fn();
Object.defineProperty(window, 'speechSynthesis', {
  writable: true,
  value: {
    speak: mockSpeak,
    cancel: mockCancel,
    getVoices: () => [{ lang: 'en-US', name: 'Test Voice' }],
  },
});

if (typeof window.SpeechSynthesisUtterance === 'undefined') {
  class MockUtterance {
    text: string;
    lang = 'en-US';
    rate = 1;
    pitch = 1;
    volume = 1;
    voice: unknown = null;
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {
    writable: true,
    value: MockUtterance,
  });
}

// Mock Howler to avoid audio context errors in jsdom.
vi.mock('howler', () => ({
  Howler: { volume: vi.fn(), ctx: null },
  Howl: vi.fn(function MockHowl() {
    return {
      play: vi.fn(),
      stop: vi.fn(),
      volume: vi.fn(),
    };
  }),
}));
