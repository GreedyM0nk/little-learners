import { describe, expect, it, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { registerBuiltInModules } from '@/core/modules/registerBuiltIns';
import { moduleRegistry } from '@/core/modules/registry';
import { AlphabetPage } from './AlphabetPage';
import { languageRegistry } from '@/languages/registry';
import { englishLanguagePack } from '@/languages/packs/en';
import { audioService } from '@/core/audio/audioService';
import type { LanguagePack } from '@/languages/types';

function renderAlphabet() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <AlphabetPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('AlphabetPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    moduleRegistry.clear();
    registerBuiltInModules();
    languageRegistry.clear();
    languageRegistry.register(englishLanguagePack, { isDefault: true });
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders all 26 letters in grid mode and switches to flashcard mode with sound triggers', () => {
    const letterSpy = vi.spyOn(audioService, 'playLetter');
    const wordSpy = vi.spyOn(audioService, 'playWord');
    const phonicSpy = vi.spyOn(audioService, 'playPhonic');

    renderAlphabet();
    const tiles = screen.getAllByRole('listitem');
    expect(tiles).toHaveLength(26);

    fireEvent.click(screen.getByTestId('letter-tile-a'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('A');
    expect(screen.getByTestId('flashcard-secondary')).toHaveTextContent('a');
    expect(screen.getByTestId('flashcard-word')).toHaveTextContent('Apple');
    expect(screen.getByTestId('flashcard-counter')).toHaveTextContent('1 / 26');

    fireEvent.click(screen.getByTestId('btn-play-letter'));
    fireEvent.click(screen.getByTestId('btn-play-word'));
    fireEvent.click(screen.getByTestId('btn-play-phonic'));
    expect(letterSpy).toHaveBeenCalledTimes(1);
    expect(wordSpy).toHaveBeenCalledTimes(1);
    expect(phonicSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('btn-next-letter'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('B');
    expect(screen.getByTestId('flashcard-word')).toHaveTextContent('Bear');

    fireEvent.click(screen.getByTestId('btn-prev-letter'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('A');
  });

  it('supports optional auto-advance progression and pausing', () => {
    vi.useFakeTimers();
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ autoAdvance: true, autoAdvanceDelayMs: 3000 })
    );

    renderAlphabet();
    fireEvent.click(screen.getByTestId('letter-tile-a'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('A');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('B');

    // Pause auto-advance and confirm it stays on B.
    fireEvent.click(screen.getByTestId('btn-toggle-auto-advance'));
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('B');
  });

  it('runs the letter recognition quiz with difficulty levels, gentle retry, and celebration', () => {
    renderAlphabet();
    fireEvent.click(screen.getByTestId('mode-quiz'));
    expect(screen.getByTestId('letter-quiz')).toBeInTheDocument();

    // Default intermediate => 3 choices.
    expect(screen.getAllByTestId(/^quiz-option-/)).toHaveLength(3);

    // Switch to beginner (2 choices) and advanced (4 choices).
    fireEvent.click(screen.getByTestId('quiz-level-beginner'));
    expect(screen.getAllByTestId(/^quiz-option-/)).toHaveLength(2);

    fireEvent.click(screen.getByTestId('quiz-level-advanced'));
    expect(screen.getAllByTestId(/^quiz-option-/)).toHaveLength(4);

    // Wrong choice shows gentle encouragement and allows retrying.
    const wrongBtn = screen
      .getAllByTestId(/^quiz-option-/)
      .find((el) => el.getAttribute('data-correct') === 'false')!;
    fireEvent.click(wrongBtn);
    expect(screen.getByTestId('quiz-feedback')).toHaveTextContent(/Good try/i);

    // Correct choice celebrates, awards a star, and unlocks Next.
    const correctBtn = screen
      .getAllByTestId(/^quiz-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(correctBtn);
    expect(screen.getByTestId('quiz-feedback')).toHaveTextContent(/Yay/i);
    expect(screen.getByTestId('quiz-score')).toHaveTextContent('1');
    expect(screen.getByTestId('quiz-next')).toBeInTheDocument();
  });

  it('renders non-cased RTL language packs cleanly without secondary lowercase glyph', () => {
    const customPack: LanguagePack = {
      ...englishLanguagePack,
      code: 'rtl-test',
      nativeName: 'RTL Test',
      script: { direction: 'rtl', hasCase: false, scriptName: 'Test RTL' },
      alphabet: {
        letters: [
          {
            ...englishLanguagePack.alphabet.letters[0],
            id: 'g1',
            displayPrimary: 'ا',
            displaySecondary: undefined,
            word: 'أسد',
          },
          {
            ...englishLanguagePack.alphabet.letters[1],
            id: 'g2',
            displayPrimary: 'ب',
            displaySecondary: undefined,
            word: 'بطة',
          },
        ],
      },
    };
    languageRegistry.register(customPack);
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ language: 'rtl-test', showBothCases: true })
    );

    renderAlphabet();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    fireEvent.click(screen.getByTestId('letter-tile-g1'));
    expect(screen.getByTestId('flashcard-primary')).toHaveTextContent('ا');
    expect(screen.queryByTestId('flashcard-secondary')).not.toBeInTheDocument();

    // Quiz caps cleanly at 2 choices for a 2-letter pack.
    fireEvent.click(screen.getByTestId('mode-quiz'));
    expect(screen.getAllByTestId(/^quiz-option-/)).toHaveLength(2);
  });
});
