import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '@/app/AppContext';
import { ColorsPage } from './ColorsPage';
import { audioService } from '@/core/audio/audioService';

function renderColors() {
  return render(
    <AppProvider>
      <MemoryRouter>
        <ColorsPage />
      </MemoryRouter>
    </AppProvider>
  );
}

describe('ColorsPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('displays all 10 colors in explore mode and speaks on tap', () => {
    const playRefSpy = vi.spyOn(audioService, 'playReference');
    renderColors();

    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    fireEvent.click(screen.getByTestId('color-card-blue'));
    expect(playRefSpy).toHaveBeenCalled();
    expect(screen.getByTestId('color-detail-card')).toHaveTextContent(/Blue/i);
    expect(screen.getByTestId('color-detail-card')).toHaveTextContent(/Whale/i);
  });

  it('runs color quiz with gentle retry and positive reinforcement', () => {
    window.localStorage.setItem(
      'little-learners:preferences',
      JSON.stringify({ quizDifficulty: 'beginner' })
    );
    renderColors();
    fireEvent.click(screen.getByTestId('colors-mode-quiz'));

    expect(screen.getAllByTestId(/^color-option-/)).toHaveLength(2);

    const wrong = screen
      .getAllByTestId(/^color-option-/)
      .find((el) => el.getAttribute('data-correct') === 'false')!;
    fireEvent.click(wrong);
    expect(screen.getByTestId('colors-feedback')).toHaveTextContent(/Good try/i);

    const right = screen
      .getAllByTestId(/^color-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(right);
    expect(screen.getByTestId('colors-feedback')).toHaveTextContent(/Yay/i);
    expect(screen.getByTestId('colors-score')).toHaveTextContent('1');
  });

  it('supports color matching mode', () => {
    renderColors();
    fireEvent.click(screen.getByTestId('colors-mode-match'));
    expect(screen.getByTestId('colors-match')).toBeInTheDocument();

    const right = screen
      .getAllByTestId(/^color-option-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(right);
    expect(screen.getByTestId('colors-feedback')).toHaveTextContent(/Yay/i);
  });
});
