import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { NumbersPage } from './NumbersPage';
import { audioService } from '@/core/audio/audioService';

function renderNumbers() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <NumbersPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('NumbersPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('displays numbers 0–20 in explore mode and updates shared counting objects on tap', () => {
    const playRefSpy = vi.spyOn(audioService, 'playReference');
    renderNumbers();

    expect(screen.getAllByRole('listitem')).toHaveLength(21);
    fireEvent.click(screen.getByTestId('number-tile-7'));
    expect(playRefSpy).toHaveBeenCalled();
    expect(screen.getByTestId('number-detail-card')).toHaveTextContent(/seven/i);
    expect(screen.getByTestId('number-counting-objects')).toBeInTheDocument();
  });

  it('runs the Counting Game with shared objects and difficulty choices', () => {
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ quizDifficulty: 'intermediate' })
    );
    renderNumbers();
    fireEvent.click(screen.getByTestId('numbers-mode-count'));

    expect(screen.getByTestId('numbers-quiz-objects')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^number-option-/)).toHaveLength(3);

    const right = screen
      .getAllByTestId(/^number-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(right);
    expect(screen.getByTestId('numbers-feedback')).toHaveTextContent(/Yay/i);
    expect(screen.getByTestId('numbers-score')).toHaveTextContent('1');
  });

  it('runs Number Recognition and Number Sequence games', () => {
    renderNumbers();
    fireEvent.click(screen.getByTestId('numbers-mode-recognize'));
    const rightRec = screen
      .getAllByTestId(/^number-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightRec);
    expect(screen.getByTestId('numbers-feedback')).toHaveTextContent(/Yay/i);

    fireEvent.click(screen.getByTestId('numbers-mode-sequence'));
    expect(screen.getByTestId('numbers-sequence-row')).toBeInTheDocument();
    const rightSeq = screen
      .getAllByTestId(/^number-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightSeq);
    expect(screen.getByTestId('numbers-feedback')).toHaveTextContent(/Yay/i);
  });
});
