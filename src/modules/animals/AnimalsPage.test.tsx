import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { AnimalsPage } from './AnimalsPage';
import { audioService } from '@/core/audio/audioService';

function renderAnimals() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <AnimalsPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('AnimalsPage (Generic Vocabulary Engine)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('displays all 12 animals across domestic, wild, and birds with category filters', () => {
    const playRefSpy = vi.spyOn(audioService, 'playReference');
    renderAnimals();

    expect(screen.getAllByRole('listitem')).toHaveLength(12);

    fireEvent.click(screen.getByTestId('animals-cat-domestic'));
    expect(screen.getAllByRole('listitem')).toHaveLength(5);

    fireEvent.click(screen.getByTestId('animals-cat-wild'));
    expect(screen.getAllByRole('listitem')).toHaveLength(4);

    fireEvent.click(screen.getByTestId('animals-cat-birds'));
    expect(screen.getAllByRole('listitem')).toHaveLength(3);

    fireEvent.click(screen.getByTestId('animals-card-owl'));
    expect(screen.getByTestId('animals-detail-card')).toHaveTextContent(/Owl/i);
    expect(playRefSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('animals-btn-hear-sound'));
    expect(playRefSpy).toHaveBeenCalledTimes(2);
  });

  it('supports listen, match-name, match-sound, and quiz activities with gentle retry', () => {
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ quizDifficulty: 'intermediate' })
    );
    renderAnimals();

    // Listen & Identify
    fireEvent.click(screen.getByTestId('animals-mode-listen'));
    expect(screen.getAllByTestId(/^animals-option-/)).toHaveLength(3);
    const wrongListen = screen
      .getAllByTestId(/^animals-option-/)
      .find((el) => el.getAttribute('data-correct') === 'false')!;
    fireEvent.click(wrongListen);
    expect(screen.getByTestId('animals-feedback')).toHaveTextContent(/Good try/i);

    const rightListen = screen
      .getAllByTestId(/^animals-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightListen);
    expect(screen.getByTestId('animals-feedback')).toHaveTextContent(/Yay/i);

    // Match Image to Name
    fireEvent.click(screen.getByTestId('animals-mode-match-name'));
    expect(screen.getByTestId('animals-match-name')).toBeInTheDocument();

    // Match Sound to Image
    fireEvent.click(screen.getByTestId('animals-mode-match-sound'));
    expect(screen.getByTestId('animals-match-sound')).toBeInTheDocument();

    // Recognition Quiz
    fireEvent.click(screen.getByTestId('animals-mode-quiz'));
    expect(screen.getByTestId('animals-quiz')).toBeInTheDocument();
  });
});
